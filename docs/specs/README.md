# Specs

Nơi giữ kiến thức bền của từng module và spec của từng task. Mỗi thư mục có `README.md` (sự thật hiện tại, sửa dần) và
các spec task `<jira-key>-<slug>.md`. Cách dùng chi tiết ở [ai-workflow.md](../rules/ai-workflow.md) mục 4.

```
docs/specs/
  llm-gateway/
    README.md                        module doc
    scrum-304-llm-gateway-stub.md    spec của một task
```

| File | Dùng khi |
|---|---|
| [template-module.md](template-module.md) | Tạo `README.md` của một module |
| [template-task-spec.md](template-task-spec.md) | Tạo spec cho task mới |

## Thư mục

Một thư mục cho mỗi module ghi bảng trong thiết kế DB, cộng mỗi module trong `services/ai/app/modules/` và gateway. Thư mục
chỉ tạo khi task đầu tiên đụng tới. Chủ của từng module ghi ở [module-owners.md](../rules/module-owners.md), không lặp ở đây.

| Thư mục | Gồm |
|---|---|
| `auth` | core/auth, web/account |
| `workspace` | core/workspace: thành viên, lời mời, thư mục, thẻ, công khai |
| `source` | core/source, web/sources |
| `ingestion` | ai/ingestion |
| `retrieval` | ai/retrieval |
| `job` | core/job, hàng đợi RabbitMQ |
| `chat` | core/chat, ai/qa, web/qa |
| `mcp` | core/mcp, ai/mcp, web/mcp |
| `llm-gateway` | ai/common/gateway, providers và quota ở core/admin |
| `wiki` | core/wiki, ai/wiki_agent, web/wiki và graph |
| `learning` | core/learning, ai/learning, web/study: quiz, flashcard, Feynman |
| `learner-memory` | hồ sơ người học trong core/learning |
| `generation` | core/generation, ai/generation: slide, video |
| `notification` | core/notification |
| `admin` | core/admin, web/admin: audit, quota, kiểm duyệt |

Tài liệu chung của hệ thống (kiến trúc, DB, nghiên cứu, UI) sẽ gom về `docs/specs/knowledge/` trong một PR riêng; trước đó vẫn ở chỗ cũ.
Module mới xuất hiện thì thêm một dòng vào bảng này và vào [module-owners.md](../rules/module-owners.md).
