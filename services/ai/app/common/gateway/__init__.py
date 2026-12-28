"""LLM Gateway (S10): the only way modules in this service call a model.

    from app.common.gateway import ChatMessage, ChatRequest, get_gateway

    result = await get_gateway().chat(ChatRequest(messages=[ChatMessage(role="user", content="hi")]))

Configuration is read from `KPA_LLM_*` environment variables, see services/ai/README.md.
"""

from app.common.gateway.config import GatewaySettings
from app.common.gateway.errors import (
    GatewayError,
    ProviderConfigError,
    ProviderError,
    ProviderTimeoutError,
)
from app.common.gateway.factory import build_gateway, get_gateway
from app.common.gateway.gateway import LLMGateway
from app.common.gateway.hooks import (
    CallInfo,
    CallOutcome,
    NoopQuotaHook,
    NoopTraceHook,
    QuotaHook,
    TraceHook,
)
from app.common.gateway.types import (
    CallContext,
    ChatMessage,
    ChatRequest,
    ChatResult,
    EmbedRequest,
    EmbedResult,
    RerankHit,
    RerankRequest,
    RerankResult,
)

__all__ = [
    "CallContext",
    "CallInfo",
    "CallOutcome",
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
