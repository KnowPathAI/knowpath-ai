"""Verifies the internal token services/core issues (aud=kpa-internal) via core's JWKS endpoint —
mirrors fcourt's auth-service/gateway-service trust model, adapted to a 2-service topology.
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
