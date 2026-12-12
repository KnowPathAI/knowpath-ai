from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Read from env vars; defaults are dev-only.

    Same ${VAR:default} spirit as services/core's application.yml.
    """

    model_config = SettingsConfigDict(env_prefix="KPA_")

    core_base_url: str = "http://localhost:8080"
    core_jwks_url: str = "http://localhost:8080/.well-known/jwks.json"
    jwt_issuer: str = "http://localhost:8080"
    jwt_audience: str = "kpa-internal"


settings = Settings()
