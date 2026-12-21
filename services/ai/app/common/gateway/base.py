"""The one interface every provider implements."""

import math
from typing import Protocol

from app.common.gateway.types import (
    ChatRequest,
    ChatResult,
    EmbedRequest,
    EmbedResult,
    RerankHit,
    RerankRequest,
    RerankResult,
)


class LLMProvider(Protocol):
    name: str

    async def chat(self, request: ChatRequest) -> ChatResult: ...

    async def embed(self, request: EmbedRequest) -> EmbedResult: ...

    async def rerank(self, request: RerankRequest) -> RerankResult: ...


def cosine(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b, strict=False))
    norm = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return dot / norm if norm else 0.0


def rank_by_scores(scores: list[float], top_n: int | None) -> list[RerankHit]:
    """Best first; ties keep the original document order."""
    order = sorted(range(len(scores)), key=lambda i: (-scores[i], i))
    if top_n is not None:
        order = order[: max(top_n, 0)]
    return [RerankHit(index=i, score=scores[i]) for i in order]
