"""Provider-neutral request and result types shared by every gateway provider."""

from typing import Literal

from pydantic import BaseModel, Field, SecretStr

Role = Literal["system", "user", "assistant"]


class ChatMessage(BaseModel):
    role: Role
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    model: str | None = None  # None = provider default from settings
    temperature: float | None = None
    max_tokens: int | None = None
    # BYOK key forwarded by core for this one request. Kept in memory only, never logged or stored.
    api_key: SecretStr | None = Field(default=None, repr=False)


class ChatResult(BaseModel):
    text: str
    model: str
    prompt_tokens: int | None = None
    completion_tokens: int | None = None


class EmbedRequest(BaseModel):
    texts: list[str]
    model: str | None = None
    api_key: SecretStr | None = Field(default=None, repr=False)


class EmbedResult(BaseModel):
    vectors: list[list[float]]
    model: str


class RerankRequest(BaseModel):
    query: str
    documents: list[str]
    top_n: int | None = None
    model: str | None = None
    api_key: SecretStr | None = Field(default=None, repr=False)


class RerankHit(BaseModel):
    index: int  # position in the request's `documents`
    score: float


class RerankResult(BaseModel):
    hits: list[RerankHit]  # best first
    model: str
