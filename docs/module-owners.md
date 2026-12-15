# Module owners

Who owns which part of the codebase (from `KnowPathAI_PhanCong_Module.docx`). Use this to pick
reviewers when you open a PR — GitHub no longer auto-requests them (CODEOWNERS was removed so
reviewers are chosen on purpose, not added to every PR that touches a folder).

Shared code that affects every module — `services/core/src/main/java/com/kpa/core/common/`, `services/ai/app/common/` and `docs/coding-rules.md` — is always reviewed by Nguyên (@donan2k5).

`docs/` (other files), `evals/`, `prompts/` and root config have no dedicated owner — anyone can review.

| Owner | GitHub | Area | Paths |
|---|---|---|---|
| Minh | @mingsensei | Ingestion & Retrieval Engine | `services/ai/app/modules/retrieval/`, `services/ai/app/modules/ingestion/` |
| Nguyên | @donan2k5 | Cited Q&A, Agent Mode, MCP, LLM Gateway & Platform | `services/ai/app/modules/qa/`, `services/ai/app/modules/mcp/`, `services/ai/app/common/gateway/`, `infra/` |
| Hải Đăng | @haidang2312 | LLM Wiki, Lint & Knowledge Graph (and shared UI) | `services/ai/app/modules/wiki_agent/`, `services/core/src/main/java/com/kpa/core/modules/wiki/`, `apps/web/src/components/ui/`, `apps/web/src/app/`, `apps/web/src/features/wiki/`, `apps/web/src/features/graph/` |
| Khoa | @Nibphamm | Adaptive Learning & Learner Memory | `services/ai/app/modules/learning/`, `apps/web/src/features/study/` |
| Tuấn | @tuall-205 | Generation Studio, Account & Workspace | `services/ai/app/modules/generation/`, `apps/web/src/features/account/` |
