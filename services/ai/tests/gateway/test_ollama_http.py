"""The real LiteLLM library against a fake Ollama: the deadline holds and the event loop stays free."""

import asyncio
import json
import threading
import time
from collections.abc import Awaitable, Iterator
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

import pytest

from app.common.gateway import (
    ChatMessage,
    ChatRequest,
    EmbedRequest,
    GatewaySettings,
    LLMGateway,
    ProviderTimeoutError,
    build_gateway,
)

CHAT = ChatRequest(messages=[ChatMessage(role="user", content="hi")])
SHOW_DELAY_S = 0.45
TICK_S = 0.01


class _Ollama(BaseHTTPRequestHandler):
    """`/api/show` is slow and fails, so LiteLLM cannot cache it; model `stall` also answers slowly."""

    paths: list[str] = []

    def log_message(self, format: str, *args: Any) -> None:
        pass

    def do_POST(self) -> None:
        body = json.loads(self.rfile.read(int(self.headers["content-length"])))
        self.paths.append(self.path)
        if self.path == "/api/show":
            time.sleep(SHOW_DELAY_S)
            self._send({"error": "no such model"}, status=404)
            return
        if body["model"] == "stall":
            time.sleep(1)
        if self.path == "/api/embed":
            self._send({"model": "m", "embeddings": [[1.0, 0.0] for _ in body["input"]]})
        else:
            self._send({"model": "m", "message": {"role": "assistant", "content": "hi"}, "done": True})

    def _send(self, payload: dict[str, Any], status: int = 200) -> None:
        data = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


class _Server(ThreadingHTTPServer):
    def handle_error(self, request: Any, client_address: Any) -> None:
        pass  # the timeout test hangs up before the reply is written


@pytest.fixture(scope="module")
def base_url() -> Iterator[str]:
    server = _Server(("127.0.0.1", 0), _Ollama)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}"
    server.shutdown()


def _gateway(base_url: str, model: str = "m", timeout_s: float = 5) -> LLMGateway:
    settings = GatewaySettings(
        provider="litellm",
        chat_model=f"ollama_chat/{model}",
        embed_model=f"ollama/{model}",
        api_base=base_url,
        timeout_s=timeout_s,
    )
    return build_gateway(settings)


async def _longest_stall(call: Awaitable[object]) -> float:
    """Run `call` beside a 10 ms ticker and return the longest the ticker was held up."""
    gaps = [0.0]

    async def tick() -> None:
        last = time.perf_counter()
        while True:
            await asyncio.sleep(TICK_S)
            now = time.perf_counter()
            gaps.append(now - last)
            last = now

    ticker = asyncio.create_task(tick())
    await asyncio.sleep(TICK_S)
    try:
        await call
        await asyncio.sleep(TICK_S * 2)
    finally:
        ticker.cancel()
    return max(gaps)


async def _warm_up(base_url: str) -> None:
    """LiteLLM imports lazily on its first call; that is not what these tests measure."""
    gateway = _gateway(base_url, model="warm-up")
    await gateway.chat(CHAT)
    await gateway.embed(EmbedRequest(texts=["a"]))


# LiteLLM looks a model up on its first call only, so every case needs a model name of its own.
@pytest.mark.parametrize("operation", ["chat", "embed"])
async def test_first_call_of_a_model_does_not_block(base_url: str, operation: str) -> None:
    await _warm_up(base_url)
    gateway = _gateway(base_url, model=f"fresh-{operation}")
    call = gateway.chat(CHAT) if operation == "chat" else gateway.embed(EmbedRequest(texts=["a"]))
    _Ollama.paths.clear()
    assert await _longest_stall(call) < SHOW_DELAY_S / 2
    assert "/api/show" not in _Ollama.paths


async def test_the_deadline_covers_the_whole_call(base_url: str) -> None:
    await _warm_up(base_url)
    gateway = _gateway(base_url, model="fresh-deadline", timeout_s=0.3)

    async def call() -> None:
        started = time.perf_counter()
        await gateway.chat(CHAT)
        assert time.perf_counter() - started < 0.3

    assert await _longest_stall(call()) < SHOW_DELAY_S / 2


async def test_stalled_ollama_times_out_without_blocking_others(base_url: str) -> None:
    await _warm_up(base_url)
    gateway = _gateway(base_url, model="stall", timeout_s=0.3)

    async def call() -> None:
        started = time.perf_counter()
        with pytest.raises(ProviderTimeoutError):
            await gateway.chat(CHAT)
        assert time.perf_counter() - started < 0.6

    assert await _longest_stall(call()) < SHOW_DELAY_S / 2
