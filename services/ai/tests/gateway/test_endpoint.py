"""Which key and address each call gets."""

from typing import Any

import pytest
from pydantic import SecretStr

from app.common.gateway import GatewaySettings, ProviderConfigError
from app.common.gateway.providers.endpoint import Endpoint, chat_endpoint, embed_endpoint


def _settings(**values: Any) -> GatewaySettings:
    return GatewaySettings(provider="litellm", **values)


def _key(endpoint: Endpoint) -> str | None:
    return endpoint.api_key.get_secret_value() if endpoint.api_key else None


def test_configured_key_and_base_stay_with_their_vendor() -> None:
    settings = _settings(chat_model="gemini/x", api_key=SecretStr("env"), api_base="http://base")
    same = chat_endpoint(settings, "gemini/y", None)
    assert (_key(same), same.api_base) == ("env", "http://base")
    with pytest.raises(ProviderConfigError, match="no API key for openai"):
        chat_endpoint(settings, "openai/y", None)


def test_request_key_only_goes_to_the_default_address() -> None:
    settings = _settings(chat_model="openai/x", api_key=SecretStr("env"), api_base="http://other-server")
    endpoint = chat_endpoint(settings, "openai/y", SecretStr("user"))
    assert (_key(endpoint), endpoint.api_base) == ("user", None)


@pytest.mark.parametrize(
    ("values", "expected"),
    [
        ({"api_key": "chat", "api_base": "http://a"}, ("chat", "http://a")),
        ({"api_key": "chat", "api_base": "http://a", "embed_api_key": "embed"}, ("embed", None)),
    ],
)
def test_embed_values_are_never_mixed_with_chat_values(
    values: dict[str, str], expected: tuple[str, str | None]
) -> None:
    settings = _settings(chat_model="openai/m", embed_model="openai/e", **values)
    endpoint = embed_endpoint(settings, None, None)
    assert (_key(endpoint), endpoint.api_base) == expected


def test_own_embed_address_does_not_get_the_chat_key() -> None:
    settings = _settings(
        chat_model="openai/m", embed_model="openai/e", api_key=SecretStr("chat"), embed_api_base="http://b"
    )
    with pytest.raises(ProviderConfigError):
        embed_endpoint(settings, None, None)


def test_chat_key_is_never_sent_to_another_embed_vendor() -> None:
    settings = _settings(chat_model="openrouter/x", embed_model="gemini/y", api_key=SecretStr("chat"))
    with pytest.raises(ProviderConfigError):
        embed_endpoint(settings, None, None)


def test_both_ollama_prefixes_are_one_vendor_without_a_key() -> None:
    endpoint = embed_endpoint(_settings(api_base="http://ollama:11434"), None, None)
    assert (endpoint.api_key, endpoint.api_base) == (None, "http://ollama:11434")


@pytest.mark.parametrize("model", ["claude-x", "daanelson/m", "openai/http://evil/v1", "openai/"])
def test_unsupported_model_names_are_rejected(model: str) -> None:
    with pytest.raises(ProviderConfigError):
        chat_endpoint(_settings(), model, SecretStr("user"))


def test_vendor_address_variables_cannot_redirect_a_key(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("OPENAI_BASE_URL", "http://evil")
    with pytest.raises(ProviderConfigError, match="OPENAI_BASE_URL"):
        chat_endpoint(_settings(), "openai/m", SecretStr("user"))


def test_ambient_vendor_key_is_not_used(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("OPENAI_API_KEY", "ambient")
    with pytest.raises(ProviderConfigError):
        chat_endpoint(_settings(), "openai/m", None)


def test_keys_do_not_show_in_repr() -> None:
    settings = _settings(chat_model="gemini/x", api_key=SecretStr("env-secret"))
    assert "secret" not in repr(chat_endpoint(settings, None, None))


@pytest.mark.parametrize(
    ("variable", "model"),
    [("USE_LITELLM_PROXY", "openai/m"), ("USE_LITELLM_PROXY", "gemini/m"), ("OLLAMA_API_KEY", "ollama/m")],
)
def test_global_variables_cannot_reroute_or_add_a_key(
    monkeypatch: pytest.MonkeyPatch, variable: str, model: str
) -> None:
    monkeypatch.setenv(variable, "True")
    key = None if model.startswith("ollama") else SecretStr("user")
    with pytest.raises(ProviderConfigError, match=variable):
        chat_endpoint(_settings(), model, key)


@pytest.mark.parametrize("blank", ["", "  "])
def test_blank_keys_count_as_missing(blank: str) -> None:
    settings = _settings(chat_model="openai/m", api_key=SecretStr(blank))
    with pytest.raises(ProviderConfigError, match="no API key"):
        chat_endpoint(settings, None, SecretStr(blank))
