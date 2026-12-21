"""LLM Gateway client (S10) — every module calls LLMs through here, never directly.

    from app.common.gateway import get_gateway, ChatRequest, ChatMessage

    result = await get_gateway().chat(ChatRequest(messages=[ChatMessage(role="user", content="hi")]))

The provider (mock, ollama, openai_compat) is chosen only by `KPA_LLM_PROVIDER`.
"""

from functools import lru_cache

from app.common.gateway.config import GatewaySettings
from app.common.gateway.errors import (
    GatewayError,
    ProviderConfigError,
    ProviderError,
    ProviderTimeoutError,
)
from app.common.gateway.gateway import LLMGateway
from app.common.gateway.hooks import NoopQuotaHook, NoopTraceHook, QuotaHook, TraceHook
from app.common.gateway.types import (
    ChatMessage,
    ChatRequest,
    ChatResult,
    EmbedRequest,
    EmbedResult,
    RerankHit,
    RerankRequest,
    RerankResult,
)


def build_gateway(settings: GatewaySettings | None = None) -> LLMGateway:
    """Build a gateway for `settings` (default: read `KPA_LLM_*` env vars)."""
    # Imports are local so an unused provider's module is never loaded.
    settings = settings or GatewaySettings()
    if settings.provider == "mock":
        from app.common.gateway.providers.mock import MockProvider

        return LLMGateway(MockProvider())
    if settings.provider == "ollama":
        from app.common.gateway.providers.ollama import OllamaProvider

        return LLMGateway(OllamaProvider(settings))
    if settings.provider == "openai_compat":
        from app.common.gateway.providers.openai_compat import OpenAICompatProvider

        return LLMGateway(OpenAICompatProvider(settings))
    raise ProviderConfigError(f"unknown provider: {settings.provider}")


@lru_cache(maxsize=1)
def get_gateway() -> LLMGateway:
    """Process-wide gateway. FastAPI: `Depends(get_gateway)`; tests override it or clear the cache."""
    return build_gateway()


__all__ = [
    "ChatMessage",
    "ChatRequest",
    "ChatResult",
    "EmbedRequest",
    "EmbedResult",
    "GatewayError",
    "GatewaySettings",
    "LLMGateway",
    "NoopQuotaHook",
    "NoopTraceHook",
    "ProviderConfigError",
    "ProviderError",
    "ProviderTimeoutError",
    "QuotaHook",
    "RerankHit",
    "RerankRequest",
    "RerankResult",
    "TraceHook",
    "build_gateway",
    "get_gateway",
]
