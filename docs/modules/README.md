# Module docs

Mỗi module của KPA có một thư mục ở đây, chứa quyết định lâu dài của module và spec của từng task. Cách dùng chi tiết ở
[ai-workflow.md](../rules/ai-workflow.md) mục 4.

```
docs/modules/
  llm-gateway/
    README.md                        module doc: sự thật hiện tại, sửa dần
    scrum-304-llm-gateway-stub.md    spec của một task
```

| File | Dùng khi |
|---|---|
| [template-module.md](template-module.md) | Tạo `README.md` của một module mới |
| [template-task-spec.md](template-task-spec.md) | Tạo spec cho task mới |

## Danh sách module

Một module cho mỗi module ghi bảng trong thiết kế DB, cộng mỗi module trong `services/ai/app/modules/` và gateway.
Thư mục chỉ tạo khi task đầu tiên đụng tới module đó.

| Thư mục | Gồm | Chủ module |
|---|---|---|
| `auth` | core/auth, web/account | Tuấn |
| `workspace` | core/workspace: thành viên, lời mời, thư mục, thẻ, công khai | Tuấn |
| `source` | core/source, web/sources | Minh |
| `ingestion` | ai/ingestion | Minh |
| `retrieval` | ai/retrieval | Minh |
| `job` | core/job, hàng đợi RabbitMQ | Nguyên |
| `chat` | core/chat, ai/qa, web/qa | Nguyên |
| `mcp` | core/mcp, ai/mcp, web/mcp | Nguyên |
| `llm-gateway` | ai/common/gateway, providers và quota ở core/admin | Nguyên |
| `wiki` | core/wiki, ai/wiki_agent, web/wiki và graph | Đăng |
| `learning` | core/learning, ai/learning, web/study: quiz, flashcard, Feynman | Khoa |
| `learner-memory` | hồ sơ người học trong core/learning | Khoa |
| `generation` | core/generation, ai/generation: slide, video | Tuấn |
| `notification` | core/notification | Nguyên |
| `admin` | core/admin, web/admin: audit, quota, kiểm duyệt | Nguyên |

Module mới xuất hiện thì thêm một dòng vào bảng này và vào [module-owners.md](../rules/module-owners.md).
