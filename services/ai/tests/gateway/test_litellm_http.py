"""The real LiteLLM library against a local fake vendor, so library upgrades cannot break us silently."""

import json
import threading
import time
from collections.abc import Iterator
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

import litellm
import pytest
from pydantic import SecretStr

from app.common.gateway import (
    ChatMessage,
    ChatRequest,
    EmbedRequest,
    GatewaySettings,
    LLMGateway,
    ProviderConfigError,
    ProviderError,
    ProviderTimeoutError,
    build_gateway,
)

CHAT = ChatRequest(messages=[ChatMessage(role="user", content="hi")])


class _Vendor(BaseHTTPRequestHandler):
    """Speaks the OpenAI wire format; the model name selects a failure."""

    def log_message(self, format: str, *args: Any) -> None:
        pass

    requests: list[str] = []

    def do_POST(self) -> None:
        body = json.loads(self.rfile.read(int(self.headers["content-length"])))
        self.requests.append(body["model"])
        if body["model"] == "stall":
            time.sleep(1)
        if body["model"].startswith("status-"):
            self._send(int(body["model"].removeprefix("status-")), {"error": {"message": "secret body"}})
        elif self.headers.get("authorization") != "Bearer test-key":
            self._send(401, {"error": {"message": "bad key"}})
        elif self.path.endswith("/embeddings"):
            data = [
                {"object": "embedding", "index": i, "embedding": [1.0, float(i)]}
                for i in range(len(body["input"]))
            ]
            self._send(200, {"object": "list", "model": "e", "data": data[::-1]})
        else:
            message = {"role": "assistant", "content": None if body["model"] == "empty" else "hello"}
            choice = {"index": 0, "finish_reason": "stop", "message": message}
            usage = {"prompt_tokens": 2, "completion_tokens": 1, "total_tokens": 3}
            self._send(
                200,
                {"id": "1", "object": "chat.completion", "created": 1, "model": "m",
                 "choices": [choice], "usage": usage},
            )  # fmt: skip

    def _send(self, status: int, payload: dict[str, Any]) -> None:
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
    server = _Server(("127.0.0.1", 0), _Vendor)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}/v1"
    server.shutdown()


def _gateway(base_url: str, model: str = "openai/m", key: str = "test-key") -> LLMGateway:
    settings = GatewaySettings(
        provider="litellm",
        chat_model=model,
        embed_model="openai/e",
        api_base=base_url,
        api_key=SecretStr(key),
    )
    return build_gateway(settings)


async def test_chat_and_embeddings_over_http(base_url: str) -> None:
    gateway = _gateway(base_url)
    chat = await gateway.chat(CHAT)
    assert (chat.text, chat.prompt_tokens, chat.completion_tokens) == ("hello", 2, 1)
    embedded = await gateway.embed(EmbedRequest(texts=["a", "b"]))
    assert embedded.vectors == [[1.0, 0.0], [1.0, 1.0]]


async def test_rejected_key_is_a_config_error(base_url: str) -> None:
    with pytest.raises(ProviderConfigError):
        await _gateway(base_url, key="wrong").chat(CHAT)


@pytest.mark.parametrize("model", ["openai/status-429", "openai/status-500", "openai/empty"])
async def test_vendor_failures_are_provider_errors(base_url: str, model: str) -> None:
    with pytest.raises(ProviderError) as info:
        await _gateway(base_url, model=model).chat(CHAT)
    assert "secret body" not in str(info.value)


@pytest.mark.parametrize("operation", ["chat", "embed"])
async def test_failed_calls_are_not_retried(base_url: str, operation: str) -> None:
    settings = GatewaySettings(
        provider="litellm",
        chat_model="openai/status-500",
        embed_model="openai/status-500",
        api_base=base_url,
        api_key=SecretStr("test-key"),
    )
    gateway = build_gateway(settings)
    _Vendor.requests.clear()
    with pytest.raises(ProviderError):
        await (gateway.chat(CHAT) if operation == "chat" else gateway.embed(EmbedRequest(texts=["a"])))
    assert len(_Vendor.requests) == 1


async def test_stalled_vendor_times_out(base_url: str) -> None:
    settings = GatewaySettings(
        provider="litellm",
        chat_model="openai/stall",
        api_base=base_url,
        api_key=SecretStr("test-key"),
        timeout_s=0.3,
    )
    started = time.perf_counter()
    with pytest.raises(ProviderTimeoutError):
        await build_gateway(settings).chat(CHAT)
    assert time.perf_counter() - started < 0.9


async def test_api_key_is_not_cached_after_the_call(base_url: str) -> None:
    gateway = _gateway(base_url, key="test-key")
    await gateway.chat(CHAT)
    await gateway.embed(EmbedRequest(texts=["a"]))
    cache = litellm.in_memory_llm_clients_cache
    assert all("test-key" not in key for key in cache.cache_dict)
    assert all(getattr(client, "api_key", None) != "test-key" for client in cache.cache_dict.values())
