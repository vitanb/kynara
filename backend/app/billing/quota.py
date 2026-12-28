"""Quota enforcement helpers — seat limits, decision quotas, trial expiry.

All functions are async and accept an AsyncSession so they compose cleanly
with existing endpoint dependencies.  Raise HTTP 402 when a limit is
exceeded so the frontend can surface a clear upgrade prompt.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import OrgMembership, Subscription, UsageRecord


# ------------------------------------------------------------------ helpers --

async def get_subscription(session: AsyncSession, org_id: str) -> Subscription | None:
    return await session.scalar(
        select(Subscription).where(
            Subscription.organization_id == uuid.UUID(org_id)
        )
    )


async def count_current_seats(session: AsyncSession, org_id: str) -> int:
    result = await session.scalar(
        select(func.count()).where(
            OrgMembership.organization_id == uuid.UUID(org_id)
        )
    )
    return int(result or 0)


def is_hard_capped(sub: Subscription) -> bool:
    """Free plans and time-boxed pilots are blocked at their limits; paid plans are metered."""
    return sub.plan == "free" or sub.access_ends_at is not None


def has_access_ended(sub: Subscription | None) -> bool:
    return bool(
        sub and sub.access_ends_at and sub.access_ends_at <= datetime.now(tz=timezone.utc)
    )


async def count_monthly_decisions(
    session: AsyncSession, org_id: str, since: datetime | None = None
) -> int:
    """Count decision usage since ``since`` (default: start of the UTC calendar month)."""
    now = datetime.now(tz=timezone.utc)
    month_start = since or now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    result = await session.scalar(
        select(func.coalesce(func.sum(UsageRecord.quantity), 0)).where(
            UsageRecord.organization_id == uuid.UUID(org_id),
            UsageRecord.metric == "decisions",
            UsageRecord.ts >= month_start,
        )
    )
    return int(result or 0)


# ------------------------------------------------------------------ checks --

async def enforce_seat_limit(session: AsyncSession, org_id: str) -> None:
    """Raise 402 if adding one more seat would exceed the plan limit."""
    sub = await get_subscription(session, org_id)
    if not sub:
        return  # no subscription row → unlimited (edge case; shouldn't happen post-signup)

    # Paid plans are managed by Stripe seat counts — don't block here
    if not is_hard_capped(sub):
        return

    current = await count_current_seats(session, org_id)
    if current >= sub.seats_included:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=(
                f"Seat limit reached: your plan includes {sub.seats_included} seat(s) "
                f"and you already have {current}. Upgrade to add more members."
            ),
        )


async def enforce_decision_quota(session: AsyncSession, org_id: str) -> None:
    """Raise 402 if the org has consumed its monthly decision quota."""
    sub = await get_subscription(session, org_id)
    if not sub:
        return

    if not is_hard_capped(sub):
        return  # paid plans are metered by Stripe — no hard block here

    # A pilot's allowance covers the whole pilot, so it doesn't reset mid-way on the 1st.
    is_pilot = sub.access_ends_at is not None
    used = await count_monthly_decisions(
        session, org_id, since=sub.current_period_start if is_pilot else None
    )
    if used >= sub.decisions_included:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=(
                f"Decision quota reached: your plan includes {sub.decisions_included:,} decisions "
                f"{'for the pilot' if is_pilot else 'per month'} and you have used {used:,}. "
                "Upgrade to continue making policy decisions."
            ),
        )


async def enforce_access_not_ended(session: AsyncSession, org_id: str) -> None:
    """Raise 402 once the org's fixed access end date has passed."""
    if has_access_ended(await get_subscription(session, org_id)):
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=(
                "Your access period has ended. Owners can still export the audit log "
                "and delete the organization."
            ),
        )


_PAST_DUE_GRACE_DAYS = 7


async def enforce_active_subscription(session: AsyncSession, org_id: str) -> None:
    """Raise 402 if the org's subscription is in a blocked state.

    States handled:
    - ``canceled`` / ``incomplete_expired`` → hard block immediately.
    - ``past_due`` → apply a 7-day grace period from ``past_due_since`` before
      blocking, giving the customer time to fix their payment method without an
      immediate service outage.  If ``past_due_since`` is not stamped (legacy row)
      we treat the subscription as blocked to be safe.
    """
    sub = await get_subscription(session, org_id)
    if not sub:
        return
    if sub.status in ("canceled", "incomplete_expired"):
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="Your subscription has ended. Please renew to continue using Kynara.",
        )
    if sub.status == "past_due":
        now = datetime.now(tz=timezone.utc)
        if sub.past_due_since is None:
            # No grace-period timestamp → block immediately (safe default for legacy rows)
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
                detail=(
                    "Your payment is past due. Please update your payment method "
                    "in the billing portal to continue using Kynara."
                ),
            )
        grace_expires = sub.past_due_since + timedelta(days=_PAST_DUE_GRACE_DAYS)
        if now >= grace_expires:
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
                detail=(
                    f"Your payment has been past due since "
                    f"{sub.past_due_since.strftime('%Y-%m-%d')} "
                    f"({_PAST_DUE_GRACE_DAYS}-day grace period has elapsed). "
                    "Please update your payment method in the billing portal."
                ),
            )


# ----------------------------------------------------------------- recording --

async def record_decision(
    session: AsyncSession,
    org_id: str,
    effect: str,
    agent_id: str | None = None,
) -> None:
    """Append a usage record for one policy decision (fire-and-forget in endpoint)."""
    dims: dict = {"effect": effect}
    if agent_id:
        dims["agent_id"] = agent_id
    session.add(
        UsageRecord(
            organization_id=uuid.UUID(org_id),
            ts=datetime.now(tz=timezone.utc),
            metric="decisions",
            quantity=1,
            dims=dims,
        )
    )
    # Caller must commit (the endpoint already does this or sqlalchemy flushes on close)
