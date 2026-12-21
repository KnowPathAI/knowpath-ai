"""LLM Gateway tests. All offline: mock provider, or httpx.MockTransport instead of a network."""

import json

import httpx
import pytest
from pydantic import SecretStr

from app.common.gateway import (
    ChatMessage,
    ChatRequest,
    EmbedRequest,
    GatewayError,
    GatewaySettings,
    LLMGateway,
    ProviderConfigError,
    ProviderError,
    ProviderTimeoutError,
    RerankRequest,
    build_gateway,
    get_gateway,
)
from app.common.gateway.providers.mock import MockProvider
from app.common.gateway.providers.ollama import OllamaProvider
from app.common.gateway.providers.openai_compat import OpenAICompatProvider

HELLO = ChatRequest(messages=[ChatMessage(role="user", content="hi")])


def _client(handler: httpx.MockTransport | None = None, fn=None) -> httpx.AsyncClient:  # type: ignore[no-untyped-def]
    return httpx.AsyncClient(transport=handler or httpx.MockTransport(fn))


async def _call_through_gateway(gateway: LLMGateway) -> tuple[str, int, int]:
    """Calling code that does not know which provider is behind the gateway."""
    chat = await gateway.chat(HELLO)
    embed = await gateway.embed(EmbedRequest(texts=["a", "b"]))
    rerank = await gateway.rerank(RerankRequest(query="cat", documents=["dog", "a cat"]))
    return chat.text, len(embed.vectors), rerank.hits[0].index


# --- mock provider and env switching -------------------------------------------------------------


async def test_mock_provider_is_offline_and_deterministic() -> None:
    gateway = build_gateway(GatewaySettings(provider="mock"))
    first = await _call_through_gateway(gateway)
    assert first == ("mock reply", 2, 1)
    assert await _call_through_gateway(gateway) == first


async def test_mock_rerank_orders_by_overlap_and_honours_top_n() -> None:
    result = await MockProvider().rerank(
        RerankRequest(query="red apple", documents=["blue sky", "apple pie", "red apple tree"], top_n=2)
    )
    assert [h.index for h in result.hits] == [2, 1]


def test_provider_is_chosen_only_by_env(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("KPA_LLM_PROVIDER", raising=False)
    assert build_gateway().provider_name == "mock"
    monkeypatch.setenv("KPA_LLM_PROVIDER", "ollama")
    assert build_gateway().provider_name == "ollama"
    monkeypatch.setenv("KPA_LLM_PROVIDER", "openai_compat")
    assert build_gateway().provider_name == "openai_compat"


def test_unknown_provider_env_fails_fast(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("KPA_LLM_PROVIDER", "nope")
    with pytest.raises(ValueError):  # pydantic ValidationError at settings load
        build_gateway()


def test_get_gateway_is_cached(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("KPA_LLM_PROVIDER", "mock")
    get_gateway.cache_clear()
    assert get_gateway() is get_gateway()
    get_gateway.cache_clear()


# --- ollama (fake HTTP layer) ----------------------------------------------------------------------


async def test_ollama_chat_embed_rerank() -> None:
    seen: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen.append(request.url.path)
        body = json.loads(request.content)
        if request.url.path == "/api/chat":
            assert body["stream"] is False and body["model"] == "qwen3:8b"
            return httpx.Response(
                200, json={"message": {"content": "hello"}, "prompt_eval_count": 3, "eval_count": 5}
            )
        assert request.url.path == "/api/embed"
        vectors = {"q": [1.0, 0.0], "far": [0.0, 1.0], "near": [1.0, 0.1]}
        return httpx.Response(200, json={"embeddings": [vectors[t] for t in body["input"]]})

    provider = OllamaProvider(GatewaySettings(provider="ollama"), _client(fn=handler))

    chat = await provider.chat(HELLO)
    assert (chat.text, chat.prompt_tokens, chat.completion_tokens) == ("hello", 3, 5)
    rerank = await provider.rerank(RerankRequest(query="q", documents=["far", "near"]))
    assert [h.index for h in rerank.hits] == [1, 0]
    assert seen == ["/api/chat", "/api/embed"]


async def test_ollama_http_error_becomes_provider_error() -> None:
    provider = OllamaProvider(
        GatewaySettings(provider="ollama"), _client(fn=lambda r: httpx.Response(500, text="secret body"))
    )
    with pytest.raises(ProviderError) as info:
        await provider.chat(HELLO)
    assert "secret body" not in str(info.value)


async def test_ollama_timeout_becomes_provider_timeout() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ReadTimeout("slow", request=request)

    provider = OllamaProvider(GatewaySettings(provider="ollama"), _client(fn=handler))
    with pytest.raises(ProviderTimeoutError):
        await provider.chat(HELLO)


async def test_ollama_unreachable_and_bad_body_are_provider_errors() -> None:
    def refuse(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("refused", request=request)

    with pytest.raises(ProviderError):
        await OllamaProvider(GatewaySettings(provider="ollama"), _client(fn=refuse)).chat(HELLO)

    bad = OllamaProvider(
        GatewaySettings(provider="ollama"), _client(fn=lambda r: httpx.Response(200, json={}))
    )
    with pytest.raises(ProviderError):
        await bad.chat(HELLO)
    with pytest.raises(ProviderError):
        await bad.embed(EmbedRequest(texts=["x"]))


# --- openai-compatible adapter ---------------------------------------------------------------------


async def test_openai_compat_chat_and_embed_use_bearer_key() -> None:
    auth: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        auth.append(request.headers["authorization"])
        if request.url.path.endswith("/chat/completions"):
            return httpx.Response(
                200,
                json={
                    "choices": [{"message": {"content": "hey"}}],
                    "usage": {"prompt_tokens": 1, "completion_tokens": 2},
                },
            )
        assert request.url.path.endswith("/embeddings")
        return httpx.Response(
            200,
            json={"data": [{"index": 1, "embedding": [0.0, 1.0]}, {"index": 0, "embedding": [1.0, 0.0]}]},
        )

    settings = GatewaySettings(provider="openai_compat", openai_api_key=SecretStr("env-key"))
    provider = OpenAICompatProvider(settings, _client(fn=handler))

    assert (await provider.chat(HELLO)).text == "hey"
    assert (await provider.embed(EmbedRequest(texts=["a", "b"]))).vectors == [[1.0, 0.0], [0.0, 1.0]]
    byok = ChatRequest(messages=HELLO.messages, api_key=SecretStr("user-key"))
    await provider.chat(byok)
    assert auth == ["Bearer env-key", "Bearer env-key", "Bearer user-key"]
    assert "user-key" not in repr(byok)


async def test_openai_compat_without_key_is_config_error() -> None:
    provider = OpenAICompatProvider(
        GatewaySettings(provider="openai_compat"), _client(fn=lambda r: httpx.Response(200))
    )
    with pytest.raises(ProviderConfigError):
        await provider.chat(HELLO)


async def test_openai_compat_error_and_timeout() -> None:
    settings = GatewaySettings(provider="openai_compat", openai_api_key=SecretStr("k"))

    with pytest.raises(ProviderError):
        await OpenAICompatProvider(settings, _client(fn=lambda r: httpx.Response(429))).chat(HELLO)

    def slow(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectTimeout("slow", request=request)

    with pytest.raises(ProviderTimeoutError):
        await OpenAICompatProvider(settings, _client(fn=slow)).chat(HELLO)

    empty = OpenAICompatProvider(settings, _client(fn=lambda r: httpx.Response(200, json={"choices": []})))
    with pytest.raises(ProviderError):
        await empty.chat(HELLO)


# --- gateway facade and hooks ------------------------------------------------------------------------


class _Failing(MockProvider):
    name = "failing"

    async def chat(self, request: ChatRequest):  # type: ignore[no-untyped-def]
        raise ProviderTimeoutError("boom")


async def test_gateway_propagates_provider_errors_and_traces_them() -> None:
    events: list[tuple[str, str, bool]] = []

    class Trace:
        def on_start(self, provider: str, operation: str) -> None:
            events.append(("start", operation, False))

        def on_end(self, provider: str, operation: str, duration_s: float, error: Exception | None) -> None:
            events.append(("end", operation, error is not None))

    gateway = LLMGateway(_Failing(), trace=Trace())
    with pytest.raises(GatewayError) as info:
        await gateway.chat(HELLO)
    assert info.value.code == "llm_timeout"
    assert events == [("start", "chat", False), ("end", "chat", True)]


async def test_quota_hook_can_reject_before_provider_is_called() -> None:
    class Deny:
        def check(self, provider: str, operation: str) -> None:
            raise GatewayError("quota exceeded")

    with pytest.raises(GatewayError):
        await LLMGateway(MockProvider(), quota=Deny()).chat(HELLO)


async def test_default_hooks_are_noops() -> None:
    assert (await LLMGateway(MockProvider("x")).chat(HELLO)).text == "x"
