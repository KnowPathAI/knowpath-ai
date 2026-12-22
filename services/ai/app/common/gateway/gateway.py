"""The facade modules call. It runs the quota and trace hooks around a provider."""

import time
from collections.abc import Awaitable, Callable

from app.common.gateway.hooks import (
    CallInfo,
    CallOutcome,
    NoopQuotaHook,
    NoopTraceHook,
    QuotaHook,
    TraceHook,
)
from app.common.gateway.providers.base import LLMProvider
from app.common.gateway.types import (
    ChatRequest,
    ChatResult,
    EmbedRequest,
    EmbedResult,
    ModelRequest,
    RerankRequest,
    RerankResult,
)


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
        return await self._run("chat", request, lambda: self._provider.chat(request))

    async def embed(self, request: EmbedRequest) -> EmbedResult:
        return await self._run("embed", request, lambda: self._provider.embed(request))

    async def rerank(self, request: RerankRequest) -> RerankResult:
        return await self._run("rerank", request, lambda: self._provider.rerank(request))

    async def _run[T](self, operation: str, request: ModelRequest, call: Callable[[], Awaitable[T]]) -> T:
        info = CallInfo(
            provider=self._provider.name,
            operation=operation,
            model=self._provider.model_for(operation, request.model),
            user_id=request.user_id,
            workspace_id=request.workspace_id,
        )
        await self._quota.check(info)
        await self._trace.on_start(info)
        started = time.perf_counter()
        try:
            result = await call()
        except BaseException as exc:
            await self._trace.on_end(info, CallOutcome(time.perf_counter() - started, error=exc))
            raise
        outcome = CallOutcome(
            time.perf_counter() - started,
            prompt_tokens=getattr(result, "prompt_tokens", None),
            completion_tokens=getattr(result, "completion_tokens", None),
        )
        await self._trace.on_end(info, outcome)
        return result
