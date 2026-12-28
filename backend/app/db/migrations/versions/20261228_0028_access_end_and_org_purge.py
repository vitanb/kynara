"""Add subscriptions.access_ends_at and allow audited orgs to be purged.

audit_events stays append-only: UPDATE is always rejected, and DELETE is rejected
unless the current transaction has declared, via ``app.purge_org_id``, that it is
purging the very organization the row belongs to (see app/db/purge.py). Without
this the ON DELETE CASCADE from organizations could never complete.

Revision ID: 20261228_0028
Revises: 20260605_0027
Create Date: 2026-12-28
"""
from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "20261228_0028"
down_revision = "20260605_0027"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "subscriptions",
        sa.Column("access_ends_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.execute(
        """
        CREATE OR REPLACE FUNCTION audit_no_update_delete() RETURNS trigger AS $$
        BEGIN
          IF TG_OP = 'DELETE'
             AND current_setting('app.purge_org_id', true) = OLD.organization_id::text THEN
            RETURN OLD;
          END IF;
          RAISE EXCEPTION 'audit_events is append-only';
        END;
        $$ LANGUAGE plpgsql;
        """
    )


def downgrade() -> None:
    op.execute(
        """
        CREATE OR REPLACE FUNCTION audit_no_update_delete() RETURNS trigger AS $$
        BEGIN
          RAISE EXCEPTION 'audit_events is append-only';
        END;
        $$ LANGUAGE plpgsql;
        """
    )
    op.drop_column("subscriptions", "access_ends_at")
