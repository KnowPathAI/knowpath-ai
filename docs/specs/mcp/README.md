# MCP

| Information | Value |
|---|---|
| Module owner | Nguyên |
| Code scope | Core MCP gateway, `services/ai/app/modules/mcp`, web MCP settings |
| Status | Design; no final tool or OAuth contract |

## 1. Purpose and boundaries

Expose workspace operations to external applications through the core gateway. Core owns authorization and persistence; AI does not call core business APIs. [SCRUM-317](../chat/scrum-317-chat-mcp-gateway-admin.md) owns the cross-module task specification.

## 2. Important decisions

| Decision | Reason | Alternative | Task |
|---|---|---|---|
| OAuth and manually created tokens; one workspace per connection; manual expiry is selectable | Approved integration workflows | OAuth only; one grant covering multiple workspaces | [SCRUM-317](../chat/scrum-317-chat-mcp-gateway-admin.md) |
| OAuth access 1 hour, refresh idle 7 days, absolute 30 days; rotate without resetting absolute expiry | Initial values selected under the owner's authorization, not mandated standard values | A perpetual OAuth grant | SCRUM-317 |
| Delete is consented separately; Write and Delete both include Read | Write must not silently grant source deletion | Fully independent scopes | SCRUM-317 |
| External app sends instructions/sources to KnowPathAI AI Wiki; core saves without a separate human confirmation | Approved write flow B; awaiting Wiki owner agreement | Proposal that a user confirms; directly accepting external Markdown | SCRUM-317 |
| Accepted work continues after connection revocation; new calls/refresh fail; results are not saved if the user lost permission or was suspended | Approved policy | Cancel every accepted operation on revocation | SCRUM-317 |
| No duplicate web chat is created by MCP ask | The external application owns its conversation | Importing MCP conversation into private web history | SCRUM-317 |
| `create_quiz` is provided and needs only Read, because a quiz is the caller's own learning data and a VIEWER may create one; manual tokens always expire, 90 days by default | Registered feature list; limit leaked-token lifetime | Skipping the quiz tool; never-expiring tokens | SCRUM-317 |

## 3. Invariants

- Application scope is intersected with current workspace/module permissions; receiving a tool name is not authorization.
- New calls check expiry/revocation, workspace and resource/audience. MCP tokens are not web tokens and are not forwarded to AI; core issues a separate internal token.
- Storage/logging must not expose raw credentials. OAuth PKCE, redirect matching, discovery/registration and resource requirements are specified in task section 5.5, not implemented here.
- Base-version conflicts must not overwrite a newer Wiki page. Current permission is rechecked before saving.
- Scope ask does not grant access to private web chat history.

## 4. Interfaces

| Side | Interface |
|---|---|
| core | OAuth/manual token gateway, consent and tools; client/grant/code/refresh storage is missing; wire contracts are not final |
| ai | ask and AI Wiki work under a core-issued trusted scope; accepted long operations return job/status handles through core |
| web | Connect/revoke/expiry/consent controls; existing mock supports a narrower token model |
| tools | F36: search_wiki, read_page, ask, add_source, write_page, create_quiz; source deletion is an approved extension. Per-tool scopes/roles and unresolved cells are in task section 5.5 |

## 5. Proposals and open questions

[Open items](../chat/scrum-317-chat-mcp-gateway-admin.md#6-câu-hỏi-còn-mở): trusted scope/version contract (D1), Wiki owner agreement on saving without confirmation (D5), minimum workspace role per tool and default consent (D8).

## 6. Change log

| Date | Task | Change |
|---|---|---|
| 2026-12-29 | SCRUM-317 | Extract durable MCP decisions and separate approved behavior, protocol requirements and unresolved decisions after review |
