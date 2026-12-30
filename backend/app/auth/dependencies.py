"""FastAPI auth dependencies."""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Annotated

from fastapi import Depends, Header, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.tokens import decode_access_token, hash_api_key
from app.billing.quota import enforce_access_not_ended
from app.core.config import get_settings
from app.db.session import SessionLocal
from app.models import ApiKey, OrgMembership, User

import logging
log = logging.getLogger("kynara.auth")


def _www_authenticate() -> dict[str, str]:
    """RFC 6750 WWW-Authenticate header for 401 responses.

    Including resource_metadata tells Claude (and any RFC 9728-aware OAuth
    client) exactly where to find the authorization server so it can trigger
    the OAuth consent flow instead of showing a generic error.
    """
    settings = get_settings()
    base = settings.app_url.rstrip("/")
    header_val = (
        'Bearer realm="Kynara",'
        f' resource_metadata="{base}/.well-known/oauth-protected-resource"'
    )
    log.info("WWW-Authenticate: %s", header_val)
    return {"WWW-Authenticate": header_val}


@dataclass(frozen=True)
class Principal:
    user_id: str | None
    org_id: str
    seat_role: str
    scopes: tuple[str, ...]
    auth_method: str  # "jwt" | "api_key"
    api_key_id: str | None = None
    is_superadmin: bool = False


# What a signed-in owner can still do after the org's access end date: identify
# themselves, export the audit log, and delete the organization.
_ALLOWED_AFTER_ACCESS_ENDS = {
    ("GET", "/api/v1/auth/me"),
    ("GET", "/api/v1/auth/me/orgs"),
    ("GET", "/api/v1/audit/export"),
    ("DELETE", "/api/v1/org"),
}


async def _get_session():
    async with SessionLocal() as s:
        yield s


async def get_principal(
    request: Request,
    authorization: Annotated[str | None, Header()] = None,
    session: AsyncSession = Depends(_get_session),
) -> Principal:
    www_auth = _www_authenticate()
    if not authorization or not authorization.lower().startswith("bearer "):
        log.info(
            "401 missing-bearer path=%s method=%s headers=%s www_auth=%s",
            getattr(getattr(session, "info", {}), "get", lambda k, d=None: d)("path", "?"),
            authorization,
            www_auth,
        )
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "Missing bearer credential",
            headers=www_auth,
        )
    credential = authorization.split(" ", 1)[1].strip()

    settings = get_settings()
    if credential.startswith(settings.api_key_prefix):
        h = hash_api_key(credential)
        row = await session.scalar(
            select(ApiKey).where(ApiKey.key_hash == h, ApiKey.revoked.is_(False))
        )
        if not row:
            raise HTTPException(
                status.HTTP_401_UNAUTHORIZED,
                "Invalid API key",
                headers=www_auth,
            )
        if row.expires_at and row.expires_at <= datetime.now(timezone.utc):
            raise HTTPException(
                status.HTTP_401_UNAUTHORIZED,
                "API key expired",
                headers=www_auth,
            )
        await enforce_access_not_ended(session, str(row.organization_id))
        try:
            row.last_used_at = datetime.now(timezone.utc)
            await session.commit()
        except Exception:
            pass
        return Principal(
            user_id=str(row.created_by_user_id),
            org_id=str(row.organization_id),
            seat_role="api_key",
            scopes=tuple(row.scopes or []),
            auth_method="api_key",
            api_key_id=str(row.id),
        )

    try:
        claims = decode_access_token(credential)
    except Exception as e:
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "Invalid token",
            headers=www_auth,
        ) from e

    membership = await session.scalar(
        select(OrgMembership).where(
            OrgMembership.user_id == claims.sub,
            OrgMembership.organization_id == claims.org,
        )
    )
    if not membership:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Org membership revoked")

    user = await session.get(User, claims.sub)
    if not user or not user.is_active:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "User inactive")

    wrapping_up = (
        membership.seat_role == "owner"
        and (request.method, request.url.path) in _ALLOWED_AFTER_ACCESS_ENDS
    )
    if not claims.is_superadmin and not wrapping_up:
        await enforce_access_not_ended(session, str(claims.org))

    return Principal(
        user_id=claims.sub,
        org_id=claims.org,
        seat_role=membership.seat_role,
        scopes=tuple(claims.scopes),
        auth_method="jwt",
        is_superadmin=claims.is_superadmin,
    )


def require_seat(*roles: str):
    async def _dep(principal: Principal = Depends(get_principal)) -> Principal:
        if principal.seat_role not in roles and principal.seat_role != "owner":
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Insufficient seat role")
        return principal
    return _dep


def require_superadmin(principal: Principal = Depends(get_principal)) -> Principal:
    if not principal.is_superadmin:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Super admin access required")
    return principal


def require_scope(scope: str):
    """Enforce that API-key principals hold the required scope.

    JWT-authenticated users (human sessions and OAuth connector tokens) bypass
    this check — their access is already governed by seat role + policy engine.
    API keys are purpose-scoped and must explicitly declare each scope they need.
    """
    async def _dep(principal: Principal = Depends(get_principal)) -> Principal:
        if principal.auth_method == "api_key" and scope not in principal.scopes:
            log.warning(
                "API key %s missing scope %r (has %s)",
                principal.api_key_id, scope, list(principal.scopes),
            )
            raise HTTPException(
                status.HTTP_403_FORBIDDEN,
                f"API key is missing required scope: {scope}",
            )
        return principal
    return _dep
