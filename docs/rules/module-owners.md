# Người phụ trách module

Ai phụ trách phần nào của code (theo `KnowPathAI_PhanCong_Module.docx`). Reviewer của task Jira chọn theo loại task
([working-rules.md](working-rules.md) mục 5.3); bảng này dùng khi cần nhờ thêm người phụ trách module review code. GitHub không
tự gán reviewer nữa (đã bỏ `CODEOWNERS`), người mở PR tự chọn.

| Người phụ trách | GitHub | Phạm vi | Đường dẫn |
|---|---|---|---|
| Minh | @mingsensei | Ingestion & Retrieval Engine | `services/ai/app/modules/retrieval/`, `services/ai/app/modules/ingestion/` |
| Nguyên | @donan2k5 | Cited Q&A, Agent Mode, MCP, LLM Gateway & Platform | `services/ai/app/modules/qa/`, `services/ai/app/modules/mcp/`, `services/ai/app/common/gateway/`, `services/core/src/main/java/com/kpa/core/ai/`, `services/core/src/main/java/com/kpa/core/mcp/`, `infra/` |
| Hải Đăng | @haidang2312 | LLM Wiki, Lint & Knowledge Graph (và UI dùng chung) | `services/ai/app/modules/wiki_agent/`, `services/core/src/main/java/com/kpa/core/modules/wiki/`, `apps/web/src/components/ui/`, `apps/web/src/app/`, `apps/web/src/features/wiki/`, `apps/web/src/features/graph/` |
| Khoa | @Nibphamm | Adaptive Learning & Learner Memory | `services/ai/app/modules/learning/`, `apps/web/src/features/study/` |
| Tuấn | @tuall-205 | Generation Studio, Account & Workspace | `services/ai/app/modules/generation/`, `apps/web/src/features/account/` |

**Phần chung ảnh hưởng mọi module** (`services/core/src/main/java/com/kpa/core/common/`, `services/ai/app/common/`,
`docs/rules/coding-rules.md`): luôn do Nguyên review.

`docs/` (các file khác), `evals/`, `prompts/` và cấu hình ở thư mục gốc: ai review cũng được.

## Module và chủ module

Bảng trên chia theo **phạm vi của từng người**. Bảng dưới chia theo **module thật** (mỗi module có thư mục riêng trong
[`docs/specs/`](../specs/README.md) chứa module doc và spec của từng task). Một người có thể là chủ nhiều module. Chủ module
giữ module doc đúng và là người đầu tiên được hỏi khi cần đổi quyết định của module.

| Module | Gồm | Chủ module |
|---|---|---|
| `auth` | core/auth, web/account | Tuấn |
| `workspace` | core/workspace: thành viên, lời mời, thư mục, thẻ, công khai | Tuấn |
| `source` | core/source, web/sources | Minh |
| `ingestion` | ai/ingestion | Minh |
| `retrieval` | ai/retrieval | Minh |
| `job` | core/job, hàng đợi RabbitMQ | Minh |
| `chat` | core/chat, ai/qa, web/qa | Nguyên |
| `mcp` | core/mcp, ai/mcp, web/mcp | Nguyên |
| `llm-gateway` | ai/common/gateway, providers và quota ở core/admin | Nguyên |
| `wiki` | core/wiki, ai/wiki_agent, web/wiki và graph | Hải Đăng |
| `learning` | core/learning, ai/learning, web/study: quiz, flashcard, Feynman | Khoa |
| `learner-memory` | hồ sơ người học trong core/learning | Khoa |
| `generation` | core/generation, ai/generation, web/generation: slide, video | Tuấn |
| `notification` | core/notification | Khoa |
| `admin` | core/admin, web/admin: audit, quota, kiểm duyệt | Nguyên |
