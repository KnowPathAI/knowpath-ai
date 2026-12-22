"""Offline provider with fixed, deterministic results. Used by tests and by default in dev."""

import hashlib
import re

from app.common.gateway.ranking import rank_by_scores
from app.common.gateway.types import (
    ChatRequest,
    ChatResult,
    EmbedRequest,
    EmbedResult,
    RerankRequest,
    RerankResult,
)

MOCK_MODEL = "mock"
EMBED_DIM = 8


def _vector(text: str) -> list[float]:
    digest = hashlib.sha256(text.encode()).digest()
    return [b / 255 for b in digest[:EMBED_DIM]]


def _words(text: str) -> set[str]:
    return set(re.findall(r"\w+", text.lower()))


class MockProvider:
    name = "mock"

    def __init__(self, reply: str = "mock reply") -> None:
        self._reply = reply

    def model_for(self, operation: str, model: str | None) -> str:
        return MOCK_MODEL

    async def chat(self, request: ChatRequest) -> ChatResult:
        return ChatResult(text=self._reply, model=MOCK_MODEL, prompt_tokens=0, completion_tokens=0)

    async def embed(self, request: EmbedRequest) -> EmbedResult:
        return EmbedResult(vectors=[_vector(t) for t in request.texts], model=MOCK_MODEL)

    async def rerank(self, request: RerankRequest) -> RerankResult:
        query = _words(request.query)
        scores = [len(query & _words(d)) / (len(query) or 1) for d in request.documents]
        return RerankResult(hits=rank_by_scores(scores, request.top_n), model=MOCK_MODEL)


__all__ = ["EMBED_DIM", "MOCK_MODEL", "MockProvider"]
