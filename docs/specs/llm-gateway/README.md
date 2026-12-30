# LLM Gateway

| Information | Value |
|---|---|
| Module owner | Nguyên; Tuấn implements TTS with Nguyên reviewing |
| Code scope | `services/ai/app/common/gateway`, core provider/credential configuration |
| Status | Basic chat/embed/rerank facade exists; orchestration remains incomplete |

## 1. Purpose and boundaries

Provide common model calls to QA, retrieval, ingestion, Wiki and generation. This module does not own retrieval algorithms, user permissions or PostgreSQL persistence. See [SCRUM-317](../chat/scrum-317-chat-mcp-gateway-admin.md) for requirements and the implementation gap table in its linked analysis.

## 2. Important decisions

| Decision | Reason | Alternative | Task |
|---|---|---|---|
| One model selector in chat; personal keys managed in Settings | Approved basic UI | Separate system/BYOK model lists | [SCRUM-317](../chat/scrum-317-chat-mcp-gateway-admin.md) |
| Multiple keys per provider, one selected active; one key per request | Approved credential management | Only one stored key per provider | SCRUM-317; current V7 cannot store this |
| Use an eligible active personal key, otherwise an offered system model/key; BYOK errors stop | Do not silently consume another key or system quota | Automatic rotation/fallback after BYOK failure | SCRUM-317 |
| System fallback only before user-visible output; never stitch another provider after partial output | Preserve response consistency and approved error behavior | Switching providers in the middle of a response | SCRUM-317 |
| Background jobs, including Research, use the system key and never carry BYOK | Keep user secrets out of queue/log/DLQ | Running Research synchronously with the user key | HLD; SCRUM-317 |
| TTS belongs in Gateway | Shared media model interface | A separate unrelated integration | Tuấn-N2; model choice waits for a listening test (D12) |

## 3. Invariants

- Only trusted internal callers invoke the gateway through the service boundary; invalid internal tokens produce 401, not a model configuration error.
- Never persist or log decrypted BYOK; AI holds it only for the request.
- llm_provider_error does not prove a failure is retryable. Current mapping also covers other HTTP failures and malformed responses; classification must be refined before implementing retries.
- The current facade has one provider and NoopQuotaHook by default. Routing fallback, actual quota, streaming, tool calling and TTS are requirements, not existing capabilities. Current rerank is embedding cosine, not a cross-encoder.

## 4. Interfaces

| Side | Interface |
|---|---|
| core | Supplies trusted user/workspace/model and request-scoped credentials; persists usage/configuration; enforces business access |
| ai | Existing LLMGateway chat/embed/rerank and ChatResult; stream/tool/TTS/timing contracts remain to be designed |
| web | Model selection and key settings through core; no direct AI or provider access is specified |

## 5. Proposals and open questions

[D12](../chat/scrum-317-chat-mcp-gateway-admin.md#6-câu-hỏi-còn-mở): Vietnamese TTS provider and operational limits. Quota/money/token/API/seats policy is a separate research task, not a selected monthly plan. Retry/fallback classifications, routing and cross-encoder integration still need design and verification.

## 6. Change log

| Date | Task | Change |
|---|---|---|
| 2026-12-29 | SCRUM-317 | Extract credential, fallback and TTS decisions; explicitly document missing orchestration and error-classification gaps |
