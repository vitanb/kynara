"""Demo-login retirement, readiness, and no third-party IP lookups."""
from __future__ import annotations

import os
import secrets

import httpx
import pytest
from sqlalchemy import select

from app.tests.integration.test_pilot_limits import _check, _make_org, client  # noqa: F401

pytestmark = pytest.mark.skipif(
    not os.environ.get("DATABASE_URL"),
    reason="integration tests require DATABASE_URL + REDIS_URL",
)


async def test_ready_when_database_is_at_head(client):  # noqa: F811
    r = await client.get("/api/v1/ready")
    assert r.json()["status"] == "ready", r.text


async def test_ready_reports_a_database_that_is_behind(client, monkeypatch):  # noqa: F811
    from app.api.v1 import health
    monkeypatch.setattr(health, "_expected_migration_head", lambda: "later")
    body = (await client.get("/api/v1/ready")).json()
    assert (body["status"], body["reason"]) == ("not_ready", "migrations_behind")


async def test_decision_makes_no_outbound_request(client, monkeypatch):  # noqa: F811
    _, _, agent, owner = await _make_org()

    async def refuse(self, request):
        raise AssertionError(f"unexpected outbound request to {request.url}")

    monkeypatch.setattr(httpx.AsyncHTTPTransport, "handle_async_request", refuse)
    client._transport.client = ("203.0.113.42", 1234)  # a public caller address
    assert (await _check(client, owner, agent)).status_code == 200


async def test_seed_refuses_production(monkeypatch):
    from app.core.config import get_settings
    from app.scripts import seed
    monkeypatch.setattr(get_settings(), "env", "prod")
    with pytest.raises(SystemExit):
        await seed.main()


@pytest.mark.parametrize("password,still_active", [("kynara-demo", False), ("changed", True)])
async def test_migration_disables_only_published_password(client, password, still_active):  # noqa: F811
    """Runs the migration's upgrade() inside a transaction that is rolled back."""
    import importlib

    from alembic.migration import MigrationContext
    from alembic.operations import Operations

    from app.auth.passwords import hash_password
    from app.db.session import engine
    from app.models import User

    mig = importlib.import_module(
        "app.db.migrations.versions.20261230_0029_disable_public_demo_logins"
    )
    other = f"{secrets.token_hex(4)}@example.com"

    def run(conn):
        users = User.__table__
        conn.execute(users.delete().where(users.c.email == "dev@demo.kynara.dev"))
        for email in ("dev@demo.kynara.dev", other):
            conn.execute(users.insert().values(
                email=email, display_name="d", password_hash=hash_password(password),
                is_active=True,
            ))
        with Operations.context(MigrationContext.configure(conn)):
            mig.upgrade()
        return {
            e: conn.scalar(select(users.c.is_active).where(users.c.email == e))
            for e in ("dev@demo.kynara.dev", other)
        }

    async with engine.connect() as conn:
        result = await conn.run_sync(run)
        await conn.rollback()
    assert result == {"dev@demo.kynara.dev": still_active, other: True}
