# Admin

| Information | Value |
|---|---|
| Module owner | Nguyên |
| Code scope | Core admin/configuration/moderation, web admin |
| Status | Design with UI mock; backend behavior is not implemented by this task |

## 1. Purpose and boundaries

Manage accounts, system model configuration, public-content moderation and operational monitoring. Membership rules belong to auth/workspace and Wiki content/revisions belong to Wiki. Durable cross-module requirements are in [SCRUM-317](../chat/scrum-317-chat-mcp-gateway-admin.md).

## 2. Important decisions

| Decision | Reason | Alternative | Task |
|---|---|---|---|
| Suspending an account does not suspend its shared workspaces; other members continue under their own permissions | Approved account/workspace separation | Blocking every workspace owned by the account | [SCRUM-317](../chat/scrum-317-chat-mcp-gateway-admin.md) |
| Account deletion is soft deletion under the system convention; lock/delete records actor/time/reason | Approved retention and accountability | Cascading workspace removal or automatic ownership transfer | SCRUM-317 |
| Every public publish/update requires a platform-admin decision on the latest content | AI may be wrong even without flags | Automatically publishing SCAN_PASS | SCRUM-317 |
| Failed AI scanning falls back to manual admin checking; admins may approve a flagged revision; rejection records a reason | Approved manual decision | Requiring a successful or clean scan | SCRUM-317 |
| Reports on public Wiki are considered by admin, without automatic hiding based on report count | Approved moderation workflow | Automatic hiding solely because a report exists | SCRUM-317 |
| While a new revision waits, guests keep seeing the approved one; never-published returns 403, revoked returns 410 | Keep public links stable | Hiding the page on every edit | SCRUM-317 |
| Workspace owner/admin switches Web Search, on by default; users still press the Web button | Each workspace decides | Platform-wide switch, off by default | SCRUM-317 |
| AI evaluation results serve development/testing only, not the product admin dashboard | Approved requirement amendment | Original F40/mock showing CI evaluation on Admin | SCRUM-317 |
| AI quota is per person; seats are separate; detailed money/token/API policy is deferred to its own task | Approved accounting boundary | Workspace AI quota from the mock | SCRUM-317 |
| In-app incident alerts; retry failed jobs is optional if feasible | Approved initial operational behavior | Mandatory email/bot alerts or retry of any job | SCRUM-317 |

## 3. Invariants

- Platform administration does not grant access to another user's full private chat. Answer-report processors receive only the question/answer/citation/reason explicitly submitted; workspace owners/admins process them.
- Only approved public content is served. The latest revision must be the content reviewed before publish.
- Source files are hidden by default in public Wiki sharing. A public link is not authorization to read private source content.
- Audit must not contain credentials or sensitive full prompts. Retry must not duplicate data or silently restart running/successful work.

## 4. Interfaces

| Side | Interface |
|---|---|
| core | Account actions, provider configuration, audit, moderation events, operational data and limited answer reports; schema/DTO gaps remain |
| ai | Reports model usage/errors and scan results; it does not decide public access or write PostgreSQL |
| web | Account/configuration/moderation/monitoring views; current mock discrepancies are recorded in the UI document |
| other modules | Wiki versions/proposals; workspace roles/publication state; job status/retry and notifications; contracts are not fully confirmed |

## 5. Proposals and open questions

[Open items](../chat/scrum-317-chat-mcp-gateway-admin.md#6-câu-hỏi-còn-mở): whether web consent lasts one question or one chat (D2) and operational limits (D12). Alert thresholds, deduplication and notification kinds need design; V6/V7 do not yet represent the full approved workflow.

## 6. Change log

| Date | Task | Change |
|---|---|---|
| 2026-12-29 | SCRUM-317 | Extract approved Admin behavior and preserve unresolved state/role decisions instead of inferring them from the mock |
