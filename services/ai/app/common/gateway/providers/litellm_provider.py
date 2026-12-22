"""Real models, through LiteLLM. The vendor is picked by the model name.

Rerank is cosine similarity over embeddings, so it works with any embedding model.
"""

import asyncio
import logging
import os
from collections.abc import Awaitable, Callable
from typing import Any

# Set before the import: do not download the price table, and do not load a .env file.
os.environ.setdefault("LITELLM_LOCAL_MODEL_COST_MAP", "True")
os.environ.setdefault("LITELLM_MODE", "PRODUCTION")

import litellm  # noqa: E402
from litellm.caching.llm_caching_handler import LLMClientCache  # noqa: E402
from litellm.exceptions import Timeout  # noqa: E402
from litellm.litellm_core_utils.model_cost_table import FailedLookup  # noqa: E402
from litellm.llms.ollama.common_utils import OllamaModelInfo  # noqa: E402

from app.common.gateway.config import GatewaySettings  # noqa: E402
from app.common.gateway.errors import (  # noqa: E402
    GatewayError,
    ProviderConfigError,
    ProviderError,
    ProviderTimeoutError,
)
from app.common.gateway.providers.endpoint import Endpoint, chat_endpoint, embed_endpoint  # noqa: E402
from app.common.gateway.providers.parsing import parse_chat, parse_embeddings  # noqa: E402
from app.common.gateway.ranking import cosine, rank_by_scores  # noqa: E402
from app.common.gateway.types import (  # noqa: E402
    ChatRequest,
    ChatResult,
    EmbedRequest,
    EmbedResult,
    RerankRequest,
    RerankResult,
)


class _NoKeyedClientCache(LLMClientCache):
    """LiteLLM caches clients for an hour; one holding an API key must not outlive its request."""

    def set_cache(
        self,
        key: str,
        value: object,
        litellm_owned_client: bool = False,
        loop_bound: bool = True,  # must match LiteLLM's default, or lookups always miss
        **kwargs: object,
    ) -> Any:
        if not getattr(value, "api_key", None):
            return super().set_cache(key, value, litellm_owned_client, loop_bound, **kwargs)


def _skip_ollama_lookup(
    self: OllamaModelInfo, model: str, api_base: str | None, api_key: str | None
) -> FailedLookup[dict[str, object]]:
    """Stands in for LiteLLM asking `/api/show` about a model.

    It does that with a blocking HTTP call on the event loop after a model's first reply, which
    stalls every other request and outlives the timeout. The answer only feeds LiteLLM's price
    and context size tables, which the gateway does not use.
    """
    return FailedLookup({"key": model, "litellm_provider": "ollama", "mode": "chat"})


# A private method: tests/gateway/test_ollama_http.py fails if an upgrade moves the lookup.
OllamaModelInfo._look_up_runtime_model_info = _skip_ollama_lookup  # type: ignore[method-assign,assignment]
litellm.in_memory_llm_clients_cache = _NoKeyedClientCache()
litellm.telemetry = False
litellm.suppress_debug_info = True
# `num_retries=0` is ignored for OpenAI-format embeddings; this is what they read.
litellm.DEFAULT_MAX_RETRIES = 0  # type: ignore[attr-defined]
# Their debug logs contain whole prompts.
for _name in ("LiteLLM", "openai", "httpcore"):
    logging.getLogger(_name).setLevel(logging.WARNING)

# Rejected key, forbidden, unknown model: configuration to fix, not an outage to fail over.
_CONFIG_STATUSES = {401, 403, 404}


def _to_gateway_error(operation: str, exc: Exception) -> GatewayError:
    """Map a LiteLLM error. Its message is dropped: it may hold request text or key hints."""
    if isinstance(exc, Timeout | TimeoutError):
        return ProviderTimeoutError(f"{operation} timed out")
    detail = type(exc).__name__
    status = getattr(exc, "status_code", None)
    if status is not None:
        detail += f", HTTP {status}"
    if status in _CONFIG_STATUSES:
        return ProviderConfigError(f"{operation}: check the model name and API key ({detail})")
    return ProviderError(f"{operation} failed ({detail})")


class LiteLLMProvider:
    name = "litellm"

    def __init__(self, settings: GatewaySettings) -> None:
        self._settings = settings

    def model_for(self, operation: str, model: str | None) -> str:
        default = self._settings.chat_model if operation == "chat" else self._settings.embed_model
        return model or default

    async def _call(
        self, operation: str, function: Callable[..., Awaitable[Any]], args: dict[str, Any]
    ) -> Any:
        try:
            # LiteLLM's timeout applies per read; this one bounds the whole call.
            async with asyncio.timeout(self._settings.timeout_s):
                return await function(**args)
        except Exception as exc:
            error = _to_gateway_error(operation, exc)
        # Raised outside `except`: the vendor error may hold user text and must not stay attached.
        raise error

    def _call_args(self, endpoint: Endpoint) -> dict[str, Any]:
        args: dict[str, Any] = {
            "model": endpoint.model,
            "timeout": self._settings.timeout_s,
            "num_retries": 0,
        }
        if endpoint.api_key is not None:
            args["api_key"] = endpoint.api_key.get_secret_value()
        if endpoint.api_base is not None:
            args["api_base"] = endpoint.api_base
        return args

    async def chat(self, request: ChatRequest) -> ChatResult:
        endpoint = chat_endpoint(self._settings, request.model, request.api_key)
        args = self._call_args(endpoint)
        args["messages"] = [message.model_dump() for message in request.messages]
        if request.temperature is not None:
            args["temperature"] = request.temperature
        if request.max_tokens is not None:
            args["max_tokens"] = request.max_tokens
        response = await self._call("chat", litellm.acompletion, args)
        return parse_chat(response, endpoint.model)

    async def embed(self, request: EmbedRequest) -> EmbedResult:
        endpoint = embed_endpoint(self._settings, request.model, request.api_key)
        args = {**self._call_args(endpoint), "input": request.texts}
        response = await self._call("embeddings", litellm.aembedding, args)
        return parse_embeddings(response, endpoint.model, expected=len(request.texts))

    async def rerank(self, request: RerankRequest) -> RerankResult:
        if not request.documents:
            return RerankResult(hits=[], model=self.model_for("rerank", request.model))
        embedded = await self.embed(
            EmbedRequest(
                texts=[request.query, *request.documents],
                model=request.model,
                api_key=request.api_key,
                user_id=request.user_id,
                workspace_id=request.workspace_id,
            )
        )
        query, *documents = embedded.vectors
        scores = [cosine(query, document) for document in documents]
        return RerankResult(hits=rank_by_scores(scores, request.top_n), model=embedded.model)
