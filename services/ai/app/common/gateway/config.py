"""Gateway settings. The provider is chosen only here, through `KPA_LLM_*` env vars."""

from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class GatewaySettings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="KPA_LLM_")

    provider: Literal["mock", "ollama", "openai_compat"] = "mock"
    timeout_s: float = 30.0
    chat_model: str = "qwen3:8b"
    embed_model: str = "nomic-embed-text"
    ollama_base_url: str = "http://localhost:11434"
    # Any OpenAI-compatible endpoint with a free tier (OpenRouter, Groq, ...). Model names are per vendor.
    openai_base_url: str = "https://openrouter.ai/api/v1"
    openai_api_key: SecretStr | None = None
