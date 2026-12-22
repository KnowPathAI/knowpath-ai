"""Facade, factory, hooks and mock provider. All offline."""

import asyncio

import pytest
from pydantic import SecretStr, ValidationError

from app.common.gateway import (
    CallInfo,
    CallOutcome,
    ChatMessage,
    ChatRequest,
    EmbedRequest,
    GatewayError,
    GatewaySettings,
    LLMGateway,
    ProviderError,
    RerankRequest,
    build_gateway,
    get_gateway,
)
from app.common.gateway.providers.mock import MockProvider

HELLO = ChatRequest(messages=[ChatMessage(role="user", content="hi")])


async def test_mock_is_the_default_and_is_deterministic() -> None:
    gateway = build_gateway()
    assert gateway.provider_name == "mock"
    assert (await gateway.chat(HELLO)).text == "mock reply"
    embed = EmbedRequest(texts=["a", "b"])
    assert await gateway.embed(embed) == await gateway.embed(embed)


async def test_mock_rerank_orders_by_overlap_and_honours_top_n() -> None:
    request = RerankRequest(query="cat", documents=["dog", "a cat"], top_n=1)
    result = await build_gateway().rerank(request)
    assert [hit.index for hit in result.hits] == [1]


def test_provider_is_chosen_by_env(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("KPA_LLM_PROVIDER", "litellm")
    assert build_gateway().provider_name == "litellm"


@pytest.mark.parametrize(
    ("name", "value"),
    [
        ("KPA_LLM_PROVIDER", "nope"),
        ("KPA_LLM_CHAT_MODEL", "no-vendor"),
        ("KPA_LLM_EMBED_MODEL", "openai/http://evil"),
        ("KPA_LLM_TIMEOUT_S", "0"),
    ],
)
def test_invalid_env_fails_fast(monkeypatch: pytest.MonkeyPatch, name: str, value: str) -> None:
    monkeypatch.setenv(name, value)
    with pytest.raises(ValidationError):
        GatewaySettings()


def test_empty_env_value_means_unset(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("KPA_LLM_API_KEY", "")
    assert GatewaySettings().api_key is None


def test_get_gateway_is_cached() -> None:
    get_gateway.cache_clear()
    assert get_gateway() is get_gateway()
    get_gateway.cache_clear()


class _Recorder:
    def __init__(self) -> None:
        self.started: list[CallInfo] = []
        self.ended: list[CallOutcome] = []

    async def on_start(self, call: CallInfo) -> None:
        self.started.append(call)

    async def on_end(self, call: CallInfo, outcome: CallOutcome) -> None:
        self.ended.append(outcome)


class _Failing(MockProvider):
    def __init__(self, error: BaseException) -> None:
        super().__init__()
        self._error = error

    async def chat(self, request: ChatRequest):  # type: ignore[no-untyped-def]
        raise self._error


async def test_hooks_see_who_called_and_the_usage() -> None:
    recorder = _Recorder()
    request = ChatRequest(messages=HELLO.messages, user_id="u-1", workspace_id="w-1")
    await LLMGateway(MockProvider(), trace=recorder).chat(request)
    call, outcome = recorder.started[0], recorder.ended[0]
    assert (call.operation, call.model, call.user_id, call.workspace_id) == ("chat", "mock", "u-1", "w-1")
    assert (outcome.error, outcome.prompt_tokens, outcome.completion_tokens) == (None, 0, 0)


@pytest.mark.parametrize("error", [ProviderError("boom"), asyncio.CancelledError()])
async def test_hooks_see_failures_and_cancellation(error: BaseException) -> None:
    recorder = _Recorder()
    with pytest.raises(type(error)):
        await LLMGateway(_Failing(error), trace=recorder).chat(HELLO)
    assert recorder.ended[0].error is error


async def test_quota_hook_rejects_before_the_provider_is_called() -> None:
    class Reject:
        async def check(self, call: CallInfo) -> None:
            raise GatewayError("over quota")

    recorder = _Recorder()
    with pytest.raises(GatewayError, match="over quota"):
        await LLMGateway(MockProvider(), trace=recorder, quota=Reject()).chat(HELLO)
    assert recorder.started == []


def test_validation_errors_do_not_repeat_keys_or_text() -> None:
    with pytest.raises(ValidationError) as info:
        ChatRequest(api_key=SecretStr("sk-raw-secret"), model="openai/m")  # type: ignore[call-arg]
    assert "sk-raw-secret" not in str(info.value)
    with pytest.raises(ValidationError) as info:
        ChatMessage(role="nobody", content="private text")  # type: ignore[arg-type]
    assert "private text" not in str(info.value)


def test_request_key_requires_a_model() -> None:
    with pytest.raises(ValidationError, match="api_key requires model"):
        ChatRequest(messages=HELLO.messages, api_key=SecretStr("k"))


@pytest.mark.parametrize(("model", "key"), [("", "k"), ("openai/m", ""), ("openai/m", " ")])
def test_blank_model_or_key_is_rejected(model: str, key: str) -> None:
    with pytest.raises(ValidationError):
        ChatRequest(messages=HELLO.messages, model=model, api_key=SecretStr(key))
