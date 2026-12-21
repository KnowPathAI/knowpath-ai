"""Empty hooks for tracing and quota. Wired to real implementations in a later sprint.

The gateway calls these around every operation; the defaults do nothing, so callers and
providers need no change when the real ones arrive.
"""

from typing import Protocol


class TraceHook(Protocol):
    def on_start(self, provider: str, operation: str) -> None: ...

    def on_end(self, provider: str, operation: str, duration_s: float, error: Exception | None) -> None: ...


class QuotaHook(Protocol):
    def check(self, provider: str, operation: str) -> None:
        """Raise a GatewayError to reject the call before it reaches the provider."""
        ...


class NoopTraceHook:
    def on_start(self, provider: str, operation: str) -> None:
        return None

    def on_end(self, provider: str, operation: str, duration_s: float, error: Exception | None) -> None:
        return None


class NoopQuotaHook:
    def check(self, provider: str, operation: str) -> None:
        return None
