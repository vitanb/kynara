"""Disable seeded demo accounts that still use the password published in the repo.

Earlier releases seeded these accounts on every start, production included. An account
whose password has since been changed is left alone. Runs once, so an account that is
deliberately re-enabled later stays enabled.

Revision ID: 20261230_0029
Revises: 20261228_0028
Create Date: 2026-12-30
"""
from __future__ import annotations

import sqlalchemy as sa
from alembic import op

from app.auth.passwords import verify_password

revision = "20261230_0029"
down_revision = "20261228_0028"
branch_labels = None
depends_on = None

_EMAILS = ("admin@demo.kynara.dev", "dev@demo.kynara.dev", "auditor@demo.kynara.dev")
_PUBLISHED_PASSWORD = "kynara-demo"  # noqa: S105 — already public; this is what we're retiring


def upgrade() -> None:
    conn = op.get_bind()
    rows = conn.execute(
        sa.text("SELECT id, password_hash FROM users WHERE email IN :emails").bindparams(
            sa.bindparam("emails", _EMAILS, expanding=True)
        )
    ).all()
    for user_id, password_hash in rows:
        if password_hash and verify_password(_PUBLISHED_PASSWORD, password_hash):
            conn.execute(sa.text("UPDATE users SET is_active = false WHERE id = :id"), {"id": user_id})
            conn.execute(
                sa.text("UPDATE refresh_sessions SET revoked = true WHERE user_id = :id"),
                {"id": user_id},
            )


def downgrade() -> None:
    pass  # never re-enable an account with a public password
