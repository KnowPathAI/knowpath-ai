"""Gateway settings, read from `KPA_LLM_*` environment variables."""

from typing import Literal

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

from app.common.gateway.vendors import MODEL_NAME_RULE, is_supported_model


class GatewaySettings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="KPA_LLM_", env_ignore_empty=True, hide_input_in_errors=True)

    provider: Literal["mock", "litellm"] = "mock"
    timeout_s: float = Field(default=30.0, gt=0)

    # LiteLLM model names, "<vendor>/<model>".
    chat_model: str = "ollama_chat/qwen3:8b"
    embed_model: str = "ollama/bge-m3"

    # Credentials and address of the chat model's vendor. A None base is the vendor's default.
    api_key: SecretStr | None = None
    api_base: str | None = None
    # Credentials and address for embeddings, when they come from another vendor.
    embed_api_key: SecretStr | None = None
    embed_api_base: str | None = None

    @field_validator("chat_model", "embed_model")
    @classmethod
    def _require_supported_model(cls, model: str) -> str:
        if not is_supported_model(model):
            raise ValueError(MODEL_NAME_RULE)
        return model
