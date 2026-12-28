"""Trace and quota hooks, empty until a later sprint.

Both are async, so a real implementation can reach Redis or core without blocking the event loop.
They receive dataclasses, so new facts can be added without changing their signatures.
"""

from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class CallInfo:
    provider: str
    operation: str
    model: str
    user_id: str | None
    workspace_id: str | None


@dataclass(frozen=True)
class CallOutcome:
    duration_s: float
    error: BaseException | None = None  # includes cancellation
    prompt_tokens: int | None = None
    completion_tokens: int | None = None


class TraceHook(Protocol):
    async def on_start(self, call: CallInfo) -> None: ...

    async def on_end(self, call: CallInfo, outcome: CallOutcome) -> None: ...


class QuotaHook(Protocol):
    async def check(self, call: CallInfo) -> None:
        """Raise a GatewayError to reject the call before it reaches the vendor."""
        ...


class NoopTraceHook:
    async def on_start(self, call: CallInfo) -> None:
        return None

    async def on_end(self, call: CallInfo, outcome: CallOutcome) -> None:
        return None


class NoopQuotaHook:
    async def check(self, call: CallInfo) -> None:
        return None
