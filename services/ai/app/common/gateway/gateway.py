"""The facade modules call. It adds the trace and quota hooks around a provider."""

import time
from collections.abc import Awaitable
from typing import TypeVar

from app.common.gateway.base import LLMProvider
from app.common.gateway.hooks import NoopQuotaHook, NoopTraceHook, QuotaHook, TraceHook
from app.common.gateway.types import (
    ChatRequest,
    ChatResult,
    EmbedRequest,
    EmbedResult,
    RerankRequest,
    RerankResult,
)

T = TypeVar("T")


class LLMGateway:
    def __init__(
        self, provider: LLMProvider, trace: TraceHook | None = None, quota: QuotaHook | None = None
    ) -> None:
        self._provider = provider
        self._trace: TraceHook = trace or NoopTraceHook()
        self._quota: QuotaHook = quota or NoopQuotaHook()

    @property
    def provider_name(self) -> str:
        return self._provider.name

    async def chat(self, request: ChatRequest) -> ChatResult:
        return await self._run("chat", self._provider.chat(request))

    async def embed(self, request: EmbedRequest) -> EmbedResult:
        return await self._run("embed", self._provider.embed(request))

    async def rerank(self, request: RerankRequest) -> RerankResult:
        return await self._run("rerank", self._provider.rerank(request))

    async def _run(self, operation: str, call: Awaitable[T]) -> T:
        name = self._provider.name
        try:
            self._quota.check(name, operation)
        except Exception:
            if hasattr(call, "close"):
                call.close()  # never awaited: avoid "coroutine was never awaited" warning
            raise
        self._trace.on_start(name, operation)
        started = time.perf_counter()
        try:
            result = await call
        except Exception as exc:
            self._trace.on_end(name, operation, time.perf_counter() - started, exc)
            raise
        self._trace.on_end(name, operation, time.perf_counter() - started, None)
        return result
