"""Verifies the internal token services/core attaches to every call into this service.

Per the HLD (docs/hld.md sections 3 and 5): users only talk to core. For each call to ai, core
signs a short-lived token (aud=kpa-internal, carrying sub, workspace_id and roles); this module
checks its signature against core's JWKS (public key, cached). That key fetch is the one allowed
call from ai to core. ai never accepts user JWTs, never calls core's business APIs, and never
touches PostgreSQL; workspace scope comes from the verified token, not from the request body.
"""

from typing import Annotated, Any

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient

from app.common.config import settings

_bearer = HTTPBearer(auto_error=False)
_jwk_client = PyJWKClient(settings.core_jwks_url, cache_keys=True)


def _decode(token: str) -> dict[str, Any]:
    try:
        signing_key = _jwk_client.get_signing_key_from_jwt(token)
        return jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            issuer=settings.jwt_issuer,
            audience=settings.jwt_audience,
        )
    except jwt.PyJWTError as exc:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or expired token") from exc


async def require_internal_token(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> dict[str, Any]:
    if credentials is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Missing bearer token")
    return _decode(credentials.credentials)
