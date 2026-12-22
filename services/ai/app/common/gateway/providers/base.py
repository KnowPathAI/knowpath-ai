"""The interface every provider implements."""

from typing import Protocol

from app.common.gateway.types import (
    ChatRequest,
    ChatResult,
    EmbedRequest,
    EmbedResult,
    RerankRequest,
    RerankResult,
)


class LLMProvider(Protocol):
    name: str

    def model_for(self, operation: str, model: str | None) -> str:
        """The model a call will use when the request names `model`."""
        ...

    async def chat(self, request: ChatRequest) -> ChatResult: ...

    async def embed(self, request: EmbedRequest) -> EmbedResult: ...

    async def rerank(self, request: RerankRequest) -> RerankResult: ...
