"""The vendors the gateway may call. Supporting another one is one line here.

An allowlist, because LiteLLM guesses the vendor of unknown names and reads some names as URLs.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class Vendor:
    needs_key: bool = True
    # Variables LiteLLM would read to change where requests go.
    base_env: tuple[str, ...] = ()
    # Variables it would read for a key when we pass none (only matters when no key is needed).
    key_env: tuple[str, ...] = ()


_OLLAMA = Vendor(needs_key=False, base_env=("OLLAMA_API_BASE",), key_env=("OLLAMA_API_KEY",))

# Sends every vendor's traffic, keys included, to a LiteLLM proxy.
PROXY_SWITCH = "USE_LITELLM_PROXY"

VENDORS: dict[str, Vendor] = {
    "anthropic": Vendor(base_env=("ANTHROPIC_API_BASE", "ANTHROPIC_BASE_URL")),
    "gemini": Vendor(base_env=("GEMINI_API_BASE",)),
    "groq": Vendor(base_env=("GROQ_API_BASE",)),
    "ollama": _OLLAMA,
    "ollama_chat": _OLLAMA,
    "openai": Vendor(base_env=("OPENAI_API_BASE", "OPENAI_BASE_URL")),
    "openrouter": Vendor(base_env=("OPENROUTER_API_BASE",)),
}


def vendor_of(model: str) -> str:
    vendor = model.partition("/")[0]
    # LiteLLM has two prefixes for Ollama: one for chat, one for embeddings.
    return "ollama" if vendor == "ollama_chat" else vendor


def is_supported_model(model: str) -> bool:
    """True for "<vendor>/<model>" with a known vendor and no URL inside."""
    vendor, _, name = model.partition("/")
    return vendor in VENDORS and bool(name) and "://" not in model


MODEL_NAME_RULE = f'model must be "<vendor>/<model>" with a vendor from: {", ".join(sorted(VENDORS))}'
