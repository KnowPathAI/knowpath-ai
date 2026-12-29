# chat

| Field | Value |
|---|---|
| Module owner | Nguyên |
| Code scope | Core chat, `services/ai/app/modules/qa`, web qa |
| Status | Design; contracts and verification are still open |

## 1. Purpose and boundaries

Cited question answering over workspace sources. Minh owns ingestion and retrieval; Nguyên owns conversations, compaction, query planning, evidence selection, answer generation and streaming. Wiki is not a chat source.

[SCRUM-317](scrum-317-chat-mcp-gateway-admin.md) holds the full requirements, including Web Search and Research. [MCP](../mcp/README.md), [LLM Gateway](../llm-gateway/README.md) and [Admin](../admin/README.md) keep their own decisions. Nothing here is implemented by that task.

## 2. Important decisions

| Decision | Reason | Alternative | Task |
|---|---|---|---|
| Scope is the workspace, or any mix of folders (with subfolders) and files | Learners see what is actually searched | Always the whole workspace; one kind of selection only | [SCRUM-317](scrum-317-chat-mcp-gateway-admin.md) |
| Sources and model are fixed at send time; permission is checked at run time; an emptied selection asks the user to choose again | Never widen a sent question | Use the latest UI state | SCRUM-317 |
| The source document opens beside the chat; a citation shows the passage, then the page or video time | Easy checking | Passage text only | SCRUM-317 |
| Up to 3 search rounds in chat, 50 in Research; Research runs as a background job with the system key | Bounded cost; survives a closed browser | QA/Agent switch; synchronous Research | SCRUM-317 |
| Web Search is switched per workspace, on by default, and used only when the user presses the Web button; queries are not individually approved | No silent web access, no repeated prompts | Automatic web search on weak retrieval | SCRUM-317 |
| History helps understand questions; every knowledge turn retrieves again | Old passages are not current evidence | Carry all old tool output | SCRUM-317 |
| Claims are cited; conflicting sources are both shown; calculations show their inputs | The learner can verify | Silently pick one side | SCRUM-317 |
| Old chats stay; a hidden or unusable source greys the citation and shows no excerpt | Chosen by the module owner | Keep the excerpt with a "source hidden" label | SCRUM-317; D7 open with Minh |
| Private chat; an error report sends only the question, answer, citation and reason to workspace owners/admins | Reports must not expose the chat | Give processors the conversation | SCRUM-317 |
| New messages queue; stopped or failed answers keep the partial text with a status; reload resumes the same request | No duplicates, no fake completion | Regenerate on reload | SCRUM-317 |

## 3. Invariants

- Core checks permission; AI never takes scope from the web request body or the prompt. Chat takes it from the signed internal token. Research runs in the background, so Core sends the allowed (source, version) pairs in the trusted job command instead. Neither the claim nor the job contract exists yet.
- An empty selection after filtering never means the whole workspace.
- No automatic reading of neighbouring passages or whole pages.
- Reading a chat and processing a report are different permissions.
- Never continue a partly streamed answer with another provider.

## 4. Interfaces

| Side | Interface |
|---|---|
| core | `chat_threads`, `chat_messages`, `message_sources`, `citations`, `answer_reports`; status, summary and web citation storage are missing |
| ai | qa orchestrates retrieval and the Gateway; locator and scope/version contract is open (D1); no PostgreSQL access and no calls back to core |
| web | Scope picker, document panel, streaming/queue/status, Web, Research and PDF; the mock does not cover all of this |

## 5. Proposals and open questions

See [open items](scrum-317-chat-mcp-gateway-admin.md#6-câu-hỏi-còn-mở). History budget and retrieval parameters are unbenchmarked drafts. The definition of one search round and the per-round and time limits must be agreed before coding.

## 6. Change log

| Date | Task | Change |
|---|---|---|
| 2026-12-29 | SCRUM-317 | Record requirements, module boundaries and the owner's answers to the open questions |
