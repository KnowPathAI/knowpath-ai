"""Turns vendor responses into gateway results, rejecting anything malformed.

Error messages name the bad fields, never their values: a response may hold user text.
"""

from typing import Any

from pydantic import BaseModel, ValidationError

from app.common.gateway.errors import ProviderError
from app.common.gateway.types import ChatResult, EmbedResult


def _build[T: BaseModel](result_type: type[T], what: str, **fields: Any) -> T:
    try:
        return result_type(**fields)
    except ValidationError as exc:
        names = sorted({".".join(str(part) for part in error["loc"]) for error in exc.errors()})
    # Raised outside `except`, so the ValidationError and its input values are not kept as context.
    raise ProviderError(f"{what} response has invalid fields: {', '.join(names)}")


def parse_chat(response: Any, model: str) -> ChatResult:
    try:
        text = response.choices[0].message.content
    except (AttributeError, IndexError, TypeError):
        raise ProviderError("chat response has no choices[0].message.content") from None
    usage = getattr(response, "usage", None)
    return _build(
        ChatResult,
        "chat",
        text=text,
        model=model,
        prompt_tokens=getattr(usage, "prompt_tokens", None),
        completion_tokens=getattr(usage, "completion_tokens", None),
    )


def parse_embeddings(response: Any, model: str, expected: int) -> EmbedResult:
    try:
        items = [item if isinstance(item, dict) else item.model_dump() for item in response.data]
        items.sort(key=lambda item: item["index"])
        indexes = [item["index"] for item in items]
        vectors = [item["embedding"] for item in items]
    except (AttributeError, KeyError, TypeError):
        raise ProviderError("embeddings response has no data[].embedding") from None
    # Every input must come back exactly once, or vectors would be matched to the wrong text.
    if indexes != list(range(expected)):
        raise ProviderError("embeddings response has missing, duplicate or out-of-range indexes")
    result = _build(EmbedResult, "embeddings", vectors=vectors, model=model)
    sizes = {len(vector) for vector in result.vectors}
    if len(sizes) != 1 or 0 in sizes:
        raise ProviderError("embeddings response has empty or uneven vectors")
    return result
