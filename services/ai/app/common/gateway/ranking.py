"""Scoring helpers shared by the providers' rerank implementations."""

import math

from app.common.gateway.types import RerankHit


def cosine(a: list[float], b: list[float]) -> float:
    """Cosine similarity of two vectors of the same length; 0 if either has no length."""
    dot = sum(x * y for x, y in zip(a, b, strict=True))
    norm = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return dot / norm if norm else 0.0


def rank_by_scores(scores: list[float], top_n: int | None) -> list[RerankHit]:
    """Best first; ties keep the original document order."""
    order = sorted(range(len(scores)), key=lambda i: (-scores[i], i))
    return [RerankHit(index=i, score=scores[i]) for i in order[:top_n]]
