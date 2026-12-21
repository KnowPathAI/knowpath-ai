"""Gateway errors. Callers catch these, never provider- or httpx-specific exceptions."""


class GatewayError(Exception):
    """Base class. `code` is the stable snake_case value that maps to a ProblemDetail code."""

    code = "llm_error"


class ProviderConfigError(GatewayError):
    code = "llm_config_invalid"


class ProviderError(GatewayError):
    """The provider answered with an error, or its answer could not be understood."""

    code = "llm_provider_error"


class ProviderTimeoutError(ProviderError):
    code = "llm_timeout"
