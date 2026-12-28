"""LiteLLM provider with LiteLLM's two network calls replaced by fakes."""

from types import SimpleNamespace
from typing import Any

import litellm
import pytest
from litellm.exceptions import AuthenticationError, RateLimitError, Timeout

from app.common.gateway import (
    ChatMessage,
    ChatRequest,
    EmbedRequest,
    GatewayError,
    GatewaySettings,
    ProviderConfigError,
    ProviderError,
    ProviderTimeoutError,
    RerankRequest,
)
from app.common.gateway.providers.litellm_provider import LiteLLMProvider

HELLO = ChatRequest(messages=[ChatMessage(role="user", content="hi")])
SECRET = "private user text"


def _fake(monkeypatch: pytest.MonkeyPatch, name: str, result: object) -> list[dict[str, Any]]:
    calls: list[dict[str, Any]] = []

    async def fake(**kwargs: Any) -> object:
        calls.append(kwargs)
        if isinstance(result, Exception):
            raise result
        return result

    monkeypatch.setattr(litellm, name, fake)
    return calls


def _chat(content: object, usage: object = None) -> SimpleNamespace:
    return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=content))], usage=usage)


def _embeddings(*items: tuple[int, list[Any]]) -> SimpleNamespace:
    return SimpleNamespace(data=[{"index": index, "embedding": vector} for index, vector in items])


def _provider(**settings: Any) -> LiteLLMProvider:
    return LiteLLMProvider(GatewaySettings(provider="litellm", **settings))


async def test_chat_sends_the_model_but_not_the_caller(monkeypatch: pytest.MonkeyPatch) -> None:
    calls = _fake(monkeypatch, "acompletion", _chat("hello", SimpleNamespace(prompt_tokens=3)))
    request = ChatRequest(messages=HELLO.messages, user_id="u-1", workspace_id="w-1", max_tokens=9)
    result = await _provider(chat_model="gemini/x", api_key="k").chat(request)
    assert (result.text, result.prompt_tokens, result.completion_tokens) == ("hello", 3, None)
    assert (calls[0]["model"], calls[0]["max_tokens"]) == ("gemini/x", 9)
    assert "u-1" not in str(calls[0]) and "w-1" not in str(calls[0])


async def test_embeddings_are_ordered_by_index(monkeypatch: pytest.MonkeyPatch) -> None:
    _fake(monkeypatch, "aembedding", _embeddings((1, [0.0, 1.0]), (0, [1.0, 0.0])))
    result = await _provider().embed(EmbedRequest(texts=["a", "b"]))
    assert result.vectors == [[1.0, 0.0], [0.0, 1.0]]


async def test_rerank_ranks_by_cosine(monkeypatch: pytest.MonkeyPatch) -> None:
    _fake(monkeypatch, "aembedding", _embeddings((0, [1.0, 0.0]), (1, [0.0, 1.0]), (2, [1.0, 0.1])))
    result = await _provider().rerank(RerankRequest(query="q", documents=["far", "near"]))
    assert [hit.index for hit in result.hits] == [1, 0]


@pytest.mark.parametrize(
    ("raised", "expected"),
    [
        (Timeout(SECRET, model="m", llm_provider="p"), ProviderTimeoutError),
        (AuthenticationError(SECRET, llm_provider="p", model="m"), ProviderConfigError),
        (RateLimitError(SECRET, llm_provider="p", model="m"), ProviderError),
        (RuntimeError(SECRET), ProviderError),
    ],
)
async def test_library_errors_become_gateway_errors(
    monkeypatch: pytest.MonkeyPatch, raised: Exception, expected: type[GatewayError]
) -> None:
    _fake(monkeypatch, "acompletion", raised)
    with pytest.raises(expected) as info:
        await _provider().chat(HELLO)
    assert SECRET not in str(info.value)
    assert info.value.__context__ is None  # nothing for a tracer to walk into


@pytest.mark.parametrize(
    "response",
    [_chat(None), _chat("ok", SimpleNamespace(prompt_tokens=SECRET)), SimpleNamespace(choices=[])],
)
async def test_malformed_chat_responses(monkeypatch: pytest.MonkeyPatch, response: object) -> None:
    _fake(monkeypatch, "acompletion", response)
    with pytest.raises(ProviderError) as info:
        await _provider().chat(HELLO)
    assert SECRET not in str(info.value)


@pytest.mark.parametrize(
    "response",
    [
        _embeddings((0, [1.0]), (0, [1.0])),
        _embeddings((0, [1.0]), (2, [1.0])),
        _embeddings((0, [1.0])),
        _embeddings((0, [1.0]), (1, [SECRET])),
        _embeddings((0, [1.0]), (1, [1.0, 2.0])),
        _embeddings((0, []), (1, [])),
        SimpleNamespace(data=None),
    ],
)
async def test_malformed_embedding_responses(monkeypatch: pytest.MonkeyPatch, response: object) -> None:
    _fake(monkeypatch, "aembedding", response)
    with pytest.raises(ProviderError) as info:
        await _provider().embed(EmbedRequest(texts=["a", "b"]))
    assert SECRET not in str(info.value)


async def test_endpoint_and_options_reach_litellm(monkeypatch: pytest.MonkeyPatch) -> None:
    calls = _fake(monkeypatch, "acompletion", _chat("ok"))
    provider = _provider(chat_model="gemini/x", api_key="env-key", api_base="http://base", timeout_s=5)
    await provider.chat(ChatRequest(messages=HELLO.messages, temperature=0.0))
    sent = calls[0]
    assert (sent["api_key"], sent["api_base"]) == ("env-key", "http://base")
    assert (sent["temperature"], sent["timeout"], sent["num_retries"]) == (0.0, 5, 0)
    assert "max_tokens" not in sent


async def test_embedding_errors_become_gateway_errors(monkeypatch: pytest.MonkeyPatch) -> None:
    _fake(monkeypatch, "aembedding", RuntimeError(SECRET))
    with pytest.raises(ProviderError, match="embeddings failed") as info:
        await _provider().embed(EmbedRequest(texts=["a"]))
    assert SECRET not in str(info.value)


async def test_rerank_without_documents_calls_nobody(monkeypatch: pytest.MonkeyPatch) -> None:
    calls = _fake(monkeypatch, "aembedding", _embeddings())
    result = await _provider().rerank(RerankRequest(query="q", documents=[]))
    assert (result.hits, calls) == ([], [])


async def test_usage_of_an_unexpected_type_is_ignored(monkeypatch: pytest.MonkeyPatch) -> None:
    _fake(monkeypatch, "acompletion", _chat("ok", "not-an-object"))
    result = await _provider().chat(HELLO)
    assert (result.text, result.prompt_tokens, result.completion_tokens) == ("ok", None, None)


async def test_clients_are_reused_unless_they_hold_a_key() -> None:
    cache = litellm.in_memory_llm_clients_cache
    plain, keyed = SimpleNamespace(api_key=None), SimpleNamespace(api_key="k")
    cache.set_cache("test-plain", plain)
    cache.set_cache("test-keyed", keyed)
    assert cache.get_cache("test-plain") is plain
    assert cache.get_cache("test-keyed") is None
