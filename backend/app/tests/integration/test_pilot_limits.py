"""Key expiry, access end date, hard caps, custom limits and org deletion."""
from __future__ import annotations

import os
import secrets
import uuid
from datetime import datetime, timedelta, timezone

import httpx
import pytest
from sqlalchemy import func, select, text, update
from sqlalchemy.exc import DBAPIError

pytestmark = pytest.mark.skipif(
    not os.environ.get("DATABASE_URL"),
    reason="integration tests require DATABASE_URL + REDIS_URL",
)

NOW = datetime.now(tz=timezone.utc)
PAST, FUTURE = NOW - timedelta(minutes=1), NOW + timedelta(days=30)


@pytest.fixture
async def client():
    from app.db.session import engine
    from app.main import create_app

    await engine.dispose()  # each test has its own event loop
    transport = httpx.ASGITransport(app=create_app())
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as c:
        yield c
    await engine.dispose()


async def _make_org(*, plan="free", seats=3, decisions=10_000, ends=None, superadmin=False):
    from app.auth.tokens import mint_access_token
    from app.db.session import SessionLocal
    from app.models import Agent, Organization, OrgMembership, Subscription, User

    tag = secrets.token_hex(6)
    async with SessionLocal() as s:
        user = User(email=f"{tag}@example.com", display_name=tag, password_hash="x")
        org = Organization(name=tag, slug=tag, plan=plan)
        s.add_all([user, org])
        await s.flush()
        agent = Agent(organization_id=org.id, slug=tag, display_name=tag)
        s.add_all([
            OrgMembership(organization_id=org.id, user_id=user.id, seat_role="owner"),
            Subscription(
                organization_id=org.id, plan=plan, status="active", seats_included=seats,
                decisions_included=decisions, access_ends_at=ends,
                current_period_start=NOW - timedelta(days=40),
            ),
            agent,
        ])
        await s.commit()
    token = mint_access_token(
        user_id=str(user.id), org_id=str(org.id), seat_role="owner", scopes=[], amr=["pwd"],
        is_superadmin=superadmin,
    )
    return org.id, user.id, agent.id, {"Authorization": f"Bearer {token}"}


async def _make_key(org_id, user_id, expires_at):
    from app.auth.tokens import hash_api_key
    from app.core.config import get_settings
    from app.db.session import SessionLocal
    from app.models import ApiKey

    raw = get_settings().api_key_prefix + secrets.token_hex(32)
    async with SessionLocal() as s:
        s.add(ApiKey(
            organization_id=org_id, created_by_user_id=user_id, display_name="k",
            key_hash=hash_api_key(raw), last_four=raw[-4:], prefix=raw[:12],
            scopes=["decisions.check"], expires_at=expires_at,
        ))
        await s.commit()
    return {"Authorization": f"Bearer {raw}"}


def _check(client, headers, agent_id):
    return client.post("/api/v1/decisions/check", headers=headers, json={
        "subject_type": "agent", "subject_id": str(agent_id), "action": "crm.read",
    })


@pytest.mark.parametrize("expires,expected", [(PAST, 401), (FUTURE, 200), (None, 200)])
async def test_api_key_expiry(client, expires, expected):
    org, user, agent, _ = await _make_org()
    r = await _check(client, await _make_key(org, user, expires), agent)
    assert r.status_code == expected, r.text


@pytest.mark.parametrize("plan", ["free", "enterprise"])
async def test_access_end_blocks_all_but_wrap_up(client, plan):
    org, user, agent, owner = await _make_org(plan=plan, ends=PAST)
    key = await _make_key(org, user, None)
    assert (await _check(client, key, agent)).status_code == 402
    assert (await _check(client, owner, agent)).status_code == 402
    assert (await client.get("/api/v1/agents", headers=owner)).status_code == 402
    assert (await client.get("/api/v1/audit/export", headers=owner)).status_code == 200
    assert (await client.get("/api/v1/auth/me", headers=owner)).status_code == 200
    assert (await client.delete("/api/v1/org", headers=owner)).status_code == 200


async def test_future_end_date_does_not_block(client):
    _, _, agent, owner = await _make_org(ends=FUTURE)
    assert (await _check(client, owner, agent)).status_code == 200


@pytest.mark.parametrize("plan,ends,expected", [
    ("free", None, 402), ("enterprise", FUTURE, 402), ("enterprise", None, 200),
])
async def test_decision_cap(client, plan, ends, expected):
    _, _, agent, owner = await _make_org(plan=plan, decisions=1, ends=ends)
    assert (await _check(client, owner, agent)).status_code == 200
    assert (await _check(client, owner, agent)).status_code == expected


async def test_pilot_cap_spans_calendar_months(client):
    from app.db.session import SessionLocal
    from app.models import UsageRecord

    org, _, agent, owner = await _make_org(decisions=5, ends=FUTURE)
    async with SessionLocal() as s:
        s.add(UsageRecord(organization_id=org, ts=NOW - timedelta(days=35),
                          metric="decisions", quantity=5, dims={}))
        await s.commit()
    assert (await _check(client, owner, agent)).status_code == 402


async def test_mcp_discovery_respects_cap(client):
    from app.db.session import SessionLocal
    from app.models.mcp_server import McpServer

    org, _, agent, owner = await _make_org(decisions=0)
    async with SessionLocal() as s:
        srv = McpServer(organization_id=org, name="m", slug="m", url="https://example.com")
        s.add(srv)
        await s.commit()
    r = await client.get(f"/api/v1/mcp/servers/{srv.id}/allowed-tools",
                         params={"subject_id": str(agent)}, headers=owner)
    assert r.status_code == 402, r.text


async def test_superadmin_sets_limits_and_seats_are_enforced(client):
    from app.db.session import SessionLocal
    from app.models import Subscription

    _, _, _, root = await _make_org(superadmin=True)
    org, _, _, owner = await _make_org(seats=1)
    _, other, _, _ = await _make_org()

    async def invite_existing():
        from app.models import User
        async with SessionLocal() as s:
            email = (await s.get(User, other)).email
        return await client.post("/api/v1/invites", headers=owner,
                                 json={"email": email, "seat_role": "developer"})

    assert (await invite_existing()).status_code == 402
    url = f"/api/v1/admin/orgs/{org}"
    assert (await client.patch(url, headers=owner, json={"seats_included": 5})).status_code == 403
    r = await client.patch(url, headers=root, json={
        "seats_included": 5, "decisions_included": 500, "access_ends_at": FUTURE.isoformat(),
    })
    assert r.status_code == 200, r.text
    assert (await invite_existing()).status_code < 300

    async def sub():
        async with SessionLocal() as s:
            return await s.scalar(select(Subscription).where(Subscription.organization_id == org))

    row = await sub()
    assert (row.seats_included, row.decisions_included, row.access_ends_at) == (5, 500, FUTURE)
    # Omitting the end date keeps it; null clears it.
    await client.patch(url, headers=root, json={"seats_included": 6})
    assert (await sub()).access_ends_at == FUTURE
    await client.patch(url, headers=root, json={"access_ends_at": None})
    assert (await sub()).access_ends_at is None


@pytest.mark.parametrize("via_admin", [False, True])
async def test_org_with_audit_history_can_be_deleted(client, via_admin):
    from app.db.session import SessionLocal
    from app.models import AuditEvent, Organization
    from app.models.org_integration import OrgIntegration

    org, _, agent, owner = await _make_org()
    other, _, other_agent, other_owner = await _make_org()
    assert (await _check(client, owner, agent)).status_code == 200
    assert (await _check(client, other_owner, other_agent)).status_code == 200
    async with SessionLocal() as s:
        s.add(OrgIntegration(organization_id=org))
        await s.commit()

    if via_admin:
        _, _, _, root = await _make_org(superadmin=True)
        r = await client.delete(f"/api/v1/admin/orgs/{org}", headers=root)
    else:
        r = await client.delete("/api/v1/org", headers=owner)
    assert r.status_code < 300, r.text

    async with SessionLocal() as s:
        async def count(model, oid):
            return await s.scalar(select(func.count()).select_from(model)
                                  .where(model.organization_id == oid))
        assert await s.get(Organization, org) is None
        assert await count(AuditEvent, org) == 0
        assert await count(OrgIntegration, org) == 0
        assert await count(AuditEvent, other) > 0


async def test_audit_log_is_still_append_only(client):
    from app.db.session import SessionLocal
    from app.models import AuditEvent

    org, _, agent, owner = await _make_org()
    await _check(client, owner, agent)
    for purge_id in (None, str(uuid.uuid4())):
        async with SessionLocal() as s:
            if purge_id:
                await s.execute(text("SELECT set_config('app.purge_org_id', :o, true)"),
                                {"o": purge_id})
            with pytest.raises(DBAPIError, match="append-only"):
                await s.execute(AuditEvent.__table__.delete()
                                .where(AuditEvent.organization_id == org))
    async with SessionLocal() as s:
        await s.execute(text("SELECT set_config('app.purge_org_id', :o, true)"), {"o": str(org)})
        with pytest.raises(DBAPIError, match="append-only"):
            await s.execute(update(AuditEvent).where(AuditEvent.organization_id == org)
                            .values(outcome="allow"))
