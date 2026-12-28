"""Decides which model, key and address one call uses.

Rules: a configured key and address travel together and only to their own vendor; a request
(BYOK) key only goes to the vendor's default address; nothing is left for LiteLLM to guess.
Ollama is the exception: it has no hosted default, so it always uses the configured address.
"""

import os
from dataclasses import dataclass, field

from pydantic import SecretStr

from app.common.gateway.config import GatewaySettings
from app.common.gateway.errors import ProviderConfigError
from app.common.gateway.vendors import (
    MODEL_NAME_RULE,
    PROXY_SWITCH,
    VENDORS,
    is_supported_model,
    vendor_of,
)


@dataclass(frozen=True)
class Endpoint:
    model: str
    api_key: SecretStr | None = field(default=None, repr=False)
    api_base: str | None = None


@dataclass(frozen=True)
class _Configured:
    model: str
    api_key: SecretStr | None = field(repr=False)
    api_base: str | None


def _present(key: SecretStr | None) -> SecretStr | None:
    """A blank key is no key: LiteLLM would replace it with one from the environment."""
    return key if key is not None and key.get_secret_value().strip() else None


def _reject_set_variables(names: tuple[str, ...]) -> None:
    found = [name for name in names if os.environ.get(name)]
    if found:
        raise ProviderConfigError(f"unset {', '.join(found)}; configure the gateway with KPA_LLM_* only")


def _resolve(model: str | None, request_key: SecretStr | None, configured: _Configured) -> Endpoint:
    model = model or configured.model
    if not is_supported_model(model):
        raise ProviderConfigError(MODEL_NAME_RULE)
    _reject_set_variables((PROXY_SWITCH,))
    request_key = _present(request_key)
    vendor = VENDORS[model.partition("/")[0]]
    same_vendor = vendor_of(model) == vendor_of(configured.model)

    key, base = request_key, None
    if same_vendor and (request_key is None or not vendor.needs_key):
        key, base = request_key or _present(configured.api_key), configured.api_base

    if vendor.needs_key and key is None:
        raise ProviderConfigError(f"no API key for {vendor_of(model)}")
    if key is None:
        _reject_set_variables(vendor.key_env)
    if base is None:
        _reject_set_variables(vendor.base_env)
    return Endpoint(model, api_key=key, api_base=base)


def chat_endpoint(settings: GatewaySettings, model: str | None, request_key: SecretStr | None) -> Endpoint:
    configured = _Configured(settings.chat_model, settings.api_key, settings.api_base)
    return _resolve(model, request_key, configured)


def embed_endpoint(settings: GatewaySettings, model: str | None, request_key: SecretStr | None) -> Endpoint:
    key, base = settings.embed_api_key, settings.embed_api_base
    # The chat key and address are reused as a pair, never mixed with embed values.
    if key is None and base is None and vendor_of(settings.embed_model) == vendor_of(settings.chat_model):
        key, base = settings.api_key, settings.api_base
    return _resolve(model, request_key, _Configured(settings.embed_model, key, base))
