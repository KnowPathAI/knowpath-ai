"""Ollama provider (local model server). Rerank is cosine similarity over embeddings."""

from typing import Any

import httpx

from app.common.gateway.base import cosine, rank_by_scores
from app.common.gateway.config import GatewaySettings
from app.common.gateway.errors import ProviderError
from app.common.gateway.providers._http import post_json
from app.common.gateway.types import (
    ChatRequest,
    ChatResult,
    EmbedRequest,
    EmbedResult,
    RerankRequest,
    RerankResult,
)


class OllamaProvider:
    name = "ollama"

    def __init__(self, settings: GatewaySettings, client: httpx.AsyncClient | None = None) -> None:
        self._settings = settings
        self._base = settings.ollama_base_url.rstrip("/")
        self._client = client or httpx.AsyncClient(timeout=settings.timeout_s)

    async def chat(self, request: ChatRequest) -> ChatResult:
        model = request.model or self._settings.chat_model
        options: dict[str, Any] = {}
        if request.temperature is not None:
            options["temperature"] = request.temperature
        if request.max_tokens is not None:
            options["num_predict"] = request.max_tokens
        payload: dict[str, Any] = {
            "model": model,
            "messages": [m.model_dump() for m in request.messages],
            "stream": False,
            "options": options,
        }
        body = await post_json(self._client, f"{self._base}/api/chat", payload)
        try:
            text = body["message"]["content"]
        except (KeyError, TypeError) as exc:
            raise ProviderError("ollama chat response has no message content") from exc
        return ChatResult(
            text=text,
            model=model,
            prompt_tokens=body.get("prompt_eval_count"),
            completion_tokens=body.get("eval_count"),
        )

    async def embed(self, request: EmbedRequest) -> EmbedResult:
        model = request.model or self._settings.embed_model
        body = await post_json(
            self._client, f"{self._base}/api/embed", {"model": model, "input": request.texts}
        )
        vectors = body.get("embeddings")
        if not isinstance(vectors, list) or len(vectors) != len(request.texts):
            raise ProviderError("ollama embed response does not match the request")
        return EmbedResult(vectors=vectors, model=model)

    async def rerank(self, request: RerankRequest) -> RerankResult:
        embedded = await self.embed(
            EmbedRequest(texts=[request.query, *request.documents], model=request.model)
        )
        query, *docs = embedded.vectors
        scores = [cosine(query, d) for d in docs]
        return RerankResult(hits=rank_by_scores(scores, request.top_n), model=embedded.model)
