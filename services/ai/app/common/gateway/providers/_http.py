"""Shared HTTP helper: maps httpx failures to gateway errors."""

from typing import Any

import httpx

from app.common.gateway.errors import ProviderError, ProviderTimeoutError


async def post_json(
    client: httpx.AsyncClient, url: str, payload: dict[str, Any], headers: dict[str, str] | None = None
) -> dict[str, Any]:
    try:
        response = await client.post(url, json=payload, headers=headers)
    except httpx.TimeoutException as exc:
        raise ProviderTimeoutError(f"timeout calling {url}") from exc
    except httpx.HTTPError as exc:
        raise ProviderError(f"cannot reach {url}: {type(exc).__name__}") from exc
    if response.status_code >= 400:
        # Body is not echoed: it may contain request data or key hints.
        raise ProviderError(f"{url} answered HTTP {response.status_code}")
    try:
        body = response.json()
    except ValueError as exc:
        raise ProviderError(f"{url} returned invalid JSON") from exc
    if not isinstance(body, dict):
        raise ProviderError(f"{url} returned an unexpected body")
    return body
