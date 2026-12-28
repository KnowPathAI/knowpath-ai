"""Calls a real model. Skipped unless KPA_LLM_LIVE=1, so CI and normal runs stay offline.

Set KPA_LLM_CHAT_MODEL, KPA_LLM_EMBED_MODEL and KPA_LLM_API_KEY in your shell, never in a file in git.
"""

import os

import pytest

from app.common.gateway import (
    ChatMessage,
    ChatRequest,
    EmbedRequest,
    GatewaySettings,
    RerankRequest,
    build_gateway,
)

pytestmark = pytest.mark.skipif(os.getenv("KPA_LLM_LIVE") != "1", reason="set KPA_LLM_LIVE=1")


async def test_live_chat_embed_rerank() -> None:
    gateway = build_gateway(GatewaySettings(provider="litellm"))

    chat = await gateway.chat(ChatRequest(messages=[ChatMessage(role="user", content="Say hi")]))
    assert chat.text.strip()
    embed = await gateway.embed(EmbedRequest(texts=["cat", "car"]))
    assert len(embed.vectors) == 2 and embed.vectors[0]
    rerank = await gateway.rerank(
        RerankRequest(query="a pet animal", documents=["a truck engine", "a small kitten"])
    )
    assert rerank.hits[0].index == 1
    print(f"\nchat={chat.text!r} model={chat.model} dims={len(embed.vectors[0])}")
