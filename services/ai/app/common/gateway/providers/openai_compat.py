"""Adapter for any OpenAI-compatible HTTP API (OpenRouter, Groq, ... free tiers).

Rerank is cosine similarity over embeddings, since the OpenAI API has no rerank endpoint.
"""

from typing import Any

import httpx

from app.common.gateway.base import cosine, rank_by_scores
from app.common.gateway.config import GatewaySettings
from app.common.gateway.errors import ProviderConfigError, ProviderError
from app.common.gateway.providers._http import post_json
from app.common.gateway.types import (
    ChatRequest,
    ChatResult,
    EmbedRequest,
    EmbedResult,
    RerankRequest,
    RerankResult,
)


class OpenAICompatProvider:
    name = "openai_compat"

    def __init__(self, settings: GatewaySettings, client: httpx.AsyncClient | None = None) -> None:
        self._settings = settings
        self._base = settings.openai_base_url.rstrip("/")
        self._client = client or httpx.AsyncClient(timeout=settings.timeout_s)

    def _headers(self, per_request_key: Any) -> dict[str, str]:
        # A BYOK key sent by core for this request wins over the env key.
        key = per_request_key or self._settings.openai_api_key
        if key is None:
            raise ProviderConfigError("no API key: set KPA_LLM_OPENAI_API_KEY or pass one per request")
        return {"Authorization": f"Bearer {key.get_secret_value()}"}

    async def chat(self, request: ChatRequest) -> ChatResult:
        model = request.model or self._settings.chat_model
        payload: dict[str, Any] = {"model": model, "messages": [m.model_dump() for m in request.messages]}
        if request.temperature is not None:
            payload["temperature"] = request.temperature
        if request.max_tokens is not None:
            payload["max_tokens"] = request.max_tokens
        body = await post_json(
            self._client, f"{self._base}/chat/completions", payload, self._headers(request.api_key)
        )
        try:
            text = body["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError) as exc:
            raise ProviderError("chat response has no choices[0].message.content") from exc
        usage = body.get("usage") or {}
        return ChatResult(
            text=text,
            model=model,
            prompt_tokens=usage.get("prompt_tokens"),
            completion_tokens=usage.get("completion_tokens"),
        )

    async def embed(self, request: EmbedRequest) -> EmbedResult:
        model = request.model or self._settings.embed_model
        body = await post_json(
            self._client,
            f"{self._base}/embeddings",
            {"model": model, "input": request.texts},
            self._headers(request.api_key),
        )
        try:
            items = sorted(body["data"], key=lambda d: d["index"])
            vectors = [d["embedding"] for d in items]
        except (KeyError, TypeError) as exc:
            raise ProviderError("embeddings response has no data[].embedding") from exc
        if len(vectors) != len(request.texts):
            raise ProviderError("embeddings response does not match the request")
        return EmbedResult(vectors=vectors, model=model)

    async def rerank(self, request: RerankRequest) -> RerankResult:
        embedded = await self.embed(
            EmbedRequest(
                texts=[request.query, *request.documents], model=request.model, api_key=request.api_key
            )
        )
        query, *docs = embedded.vectors
        scores = [cosine(query, d) for d in docs]
        return RerankResult(hits=rank_by_scores(scores, request.top_n), model=embedded.model)
