# Người phụ trách module

Ai phụ trách phần nào của code (theo `KnowPathAI_PhanCong_Module.docx`). Reviewer của task Jira chọn theo loại task
([working-rules.md](working-rules.md) mục 5.3); bảng này dùng khi cần nhờ thêm người phụ trách module review code. GitHub không
tự gán reviewer nữa (đã bỏ `CODEOWNERS`), người mở PR tự chọn.

| Người phụ trách | GitHub       | Phạm vi                                             | Đường dẫn                                                                                                                                                                                                          |
| --------------- | ------------ | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Minh            | @mingsensei  | Ingestion & Retrieval Engine                        | `services/ai/app/modules/retrieval/`, `services/ai/app/modules/ingestion/`                                                                                                                                         |
| Nguyên          | @donan2k5    | Cited Q&A, Agent Mode, MCP, LLM Gateway & Platform  | `services/ai/app/modules/qa/`, `services/ai/app/modules/mcp/`, `services/ai/app/common/gateway/`, `services/core/src/main/java/com/kpa/core/ai/`, `services/core/src/main/java/com/kpa/core/mcp/`, `infra/`        |
| Hải Đăng        | @haidang2312 | LLM Wiki, Lint & Knowledge Graph (và UI dùng chung) | `services/ai/app/modules/wiki_agent/`, `services/core/src/main/java/com/kpa/core/modules/wiki/`, `apps/web/src/components/ui/`, `apps/web/src/app/`, `apps/web/src/features/wiki/`, `apps/web/src/features/graph/` |
| Khoa            | @Nibphamm    | Adaptive Learning & Learner Memory                  | `services/ai/app/modules/learning/`, `apps/web/src/features/study/`                                                                                                                                                |
| Tuấn            | @tuall-205   | Generation Studio, Account & Workspace              | `services/ai/app/modules/generation/`, `apps/web/src/features/account/`                                                                                                                                            |

**Phần chung ảnh hưởng mọi module** (`services/core/src/main/java/com/kpa/core/common/`, `services/ai/app/common/`,
`docs/rules/coding-rules.md`): luôn do Nguyên review.

`docs/` (các file khác), `evals/`, `prompts/` và cấu hình ở thư mục gốc: ai review cũng được.
