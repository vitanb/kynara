"""Permanent organization deletion."""
from __future__ import annotations

import uuid

from sqlalchemy import delete, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Organization
from app.models.org_integration import OrgIntegration


async def purge_organization(session: AsyncSession, org_id: uuid.UUID) -> None:
    """Delete an organization and everything it owns. The caller commits.

    ``app.purge_org_id`` is transaction-local and lets the audit_events trigger
    accept the cascade for this one organization only.
    """
    await session.execute(
        text("SELECT set_config('app.purge_org_id', :oid, true)").bindparams(oid=str(org_id))
    )
    # org_integrations has no foreign key to organizations, so nothing cascades to it.
    await session.execute(delete(OrgIntegration).where(OrgIntegration.organization_id == org_id))
    await session.execute(delete(Organization).where(Organization.id == org_id))
