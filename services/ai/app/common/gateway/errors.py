"""Gateway errors. Callers catch these, never a vendor or library exception."""


class GatewayError(Exception):
    """Base class. `code` is the stable value used as the ProblemDetail code."""

    code = "llm_error"


class ProviderConfigError(GatewayError):
    """The model name or API key is missing, malformed or rejected."""

    code = "llm_config_invalid"


class ProviderError(GatewayError):
    """The vendor answered with an error, or its answer could not be understood."""

    code = "llm_provider_error"


class ProviderTimeoutError(ProviderError):
    code = "llm_timeout"
