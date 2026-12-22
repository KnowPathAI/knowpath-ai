"""Provider-neutral request and result types."""

from typing import Literal, Self

from pydantic import BaseModel, ConfigDict, Field, SecretStr, model_validator

Role = Literal["system", "user", "assistant"]


class _Private(BaseModel):
    # Validation errors end up in logs, so they must not repeat keys or user text.
    model_config = ConfigDict(hide_input_in_errors=True)


class CallContext(_Private):
    """Who a call is for. Passed to the hooks, never sent to a model vendor."""

    user_id: str | None = None
    workspace_id: str | None = None


class ModelRequest(CallContext):
    """Fields shared by every request."""

    # "<vendor>/<model>"; None uses the configured default.
    model: str | None = Field(default=None, min_length=1)
    # BYOK key forwarded by core for this one request. Kept in memory only, never logged or stored.
    api_key: SecretStr | None = Field(default=None, repr=False)

    @model_validator(mode="after")
    def _key_needs_a_model(self) -> Self:
        if self.api_key is not None and not self.api_key.get_secret_value().strip():
            raise ValueError("api_key is blank; leave it out instead")
        # A key belongs to one vendor; without a model it would go to whatever is configured.
        if self.api_key is not None and self.model is None:
            raise ValueError("api_key requires model")
        return self


class ChatMessage(_Private):
    role: Role
    content: str


class ChatRequest(ModelRequest):
    messages: list[ChatMessage] = Field(min_length=1)
    temperature: float | None = None
    max_tokens: int | None = Field(default=None, gt=0)


class ChatResult(_Private):
    text: str
    model: str
    prompt_tokens: int | None = None
    completion_tokens: int | None = None


class EmbedRequest(ModelRequest):
    texts: list[str] = Field(min_length=1)


class EmbedResult(_Private):
    vectors: list[list[float]]  # same order as the request's `texts`
    model: str


class RerankRequest(ModelRequest):
    query: str
    documents: list[str]
    top_n: int | None = Field(default=None, gt=0)


class RerankHit(_Private):
    index: int  # position in the request's `documents`
    score: float


class RerankResult(_Private):
    hits: list[RerankHit]  # best first
    model: str
