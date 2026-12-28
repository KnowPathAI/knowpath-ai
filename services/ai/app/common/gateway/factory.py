"""Builds the gateway for the configured provider."""

from functools import lru_cache

from app.common.gateway.config import GatewaySettings
from app.common.gateway.gateway import LLMGateway
from app.common.gateway.providers.base import LLMProvider


def _build_provider(settings: GatewaySettings) -> LLMProvider:
    # Imported here so that LiteLLM, which is slow to import, is only loaded when it is used.
    if settings.provider == "litellm":
        from app.common.gateway.providers.litellm_provider import LiteLLMProvider

        return LiteLLMProvider(settings)

    from app.common.gateway.providers.mock import MockProvider

    return MockProvider()


def build_gateway(settings: GatewaySettings | None = None) -> LLMGateway:
    """Build a gateway for `settings`, or for the `KPA_LLM_*` environment variables."""
    return LLMGateway(_build_provider(settings or GatewaySettings()))


@lru_cache(maxsize=1)
def get_gateway() -> LLMGateway:
    """Process-wide gateway. Use as `Depends(get_gateway)`; tests override it or clear the cache."""
    return build_gateway()
