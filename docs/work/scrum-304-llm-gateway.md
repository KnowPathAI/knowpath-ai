# SCRUM-304 · LLM Gateway stub

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S10: gateway] LLM Gateway stub (mock, Ollama, model free) — [SCRUM-304](https://bro73.atlassian.net/browse/SCRUM-304) |
| PR | Xem mục PR |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Chưa gán |
| Version hiện tại | 1 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-21 | Từ Phúc Nguyên | Bản đầu |

## Task làm gì

Mọi module trong `services/ai` gọi LLM qua một interface chung (`chat`, `embed`, `rerank`), chọn provider bằng biến môi trường, và test chạy offline.

## Kết quả

Code ở `services/ai/app/common/gateway/`, test ở `services/ai/tests/gateway/`, cách dùng và cách thêm provider ở `services/ai/README.md`.

| Phần | Nội dung |
|---|---|
| Interface | `LLMGateway.chat / embed / rerank` nhận và trả kiểu trong `types.py`; `get_gateway()` cho FastAPI `Depends` |
| Provider | `mock` (kết quả cố định, mặc định), `ollama` (`/api/chat`, `/api/embed`), `openai_compat` (`/chat/completions`, `/embeddings`, dùng được với OpenRouter, Groq...) |
| Chọn provider | Chỉ bằng `KPA_LLM_PROVIDER` và các biến `KPA_LLM_*` (bảng trong README); code gọi không đổi |
| Lỗi | `ProviderError`, `ProviderTimeoutError`, `ProviderConfigError`, đều là `GatewayError` có `code` ổn định; không lộ lỗi httpx, không đưa body phản hồi vào thông báo lỗi |
| Hook | `TraceHook`, `QuotaHook` rỗng (no-op), gateway gọi quanh mỗi thao tác; nối thật ở sprint sau |
| Khóa BYOK | Mỗi request có thể mang `api_key` (`SecretStr`, không in ra repr); thắng khóa trong env |

Tự kiểm tra: `cd services/ai && pytest tests/gateway`.

## Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi |
|---|---|---|---|
| Đặt ở `app/common/gateway/` | Package `llm_gateway` như Jira | `module-owners.md` và `coding-rules.md` mục 196 đã chốt đường dẫn này, chỉ gọi LLM qua đó | Tên khác mô tả Jira; cần sửa description Jira |
| `rerank` của ollama và openai_compat tính cosine trên embedding | Gọi endpoint rerank riêng (Cohere, Jina) | Ollama và API kiểu OpenAI không có endpoint rerank; giữ interface đủ ba thao tác | Chất lượng thấp hơn cross-encoder; thay bằng provider rerank thật khi cần |
| Một adapter `openai_compat` thay vì adapter riêng từng vendor | Adapter OpenRouter, Groq riêng | Cùng giao thức, đổi `KPA_LLM_OPENAI_BASE_URL` là đủ | Vendor có tham số riêng thì phải thêm adapter |
| Test HTTP bằng `httpx.MockTransport` | Chạy container Ollama | SCRUM-298 (Docker Compose) chưa merge; test không phụ thuộc mạng | Chưa kiểm chứng với Ollama thật |
| Không retry, không fallback provider | Retry và provider dự phòng trong gateway | HLD có nhắc provider dự phòng, nhưng stub chỉ cần lỗi rõ ràng | Việc retry và fallback để sprint sau |

## Kiểm tra đã chạy

Trong `services/ai` (Python 3.12.12, venv riêng):

| Lệnh | Kết quả |
|---|---|
| `ruff format .` và `ruff check .` | Đạt |
| `mypy app tests` | Đạt, 27 file |
| `pytest` | 17 test đạt, gồm 15 test mới cho gateway (mock offline, đổi provider bằng env, lỗi HTTP, timeout, hook) |

Chưa chạy: gọi Ollama thật, gọi API model free thật (không có khóa), CI trên PR.

AI hỗ trợ: Claude Code viết code, test và tài liệu; người làm kiểm tra bằng cách chạy lint, mypy, pytest ở trên và đọc lại diff.

## PR

Ghi trong mô tả PR (draft vào `dev`).

## Còn mở

| Việc | Khi nào |
|---|---|
| Nối trace và quota thật vào hook | Sprint sau |
| Retry, fallback provider, streaming | Khi module đầu tiên cần |
| Thử với Ollama thật qua Docker Compose | Sau khi SCRUM-298 merge |
| Cập nhật description Jira: package `app/common/gateway` thay cho `llm_gateway` | Người làm task |
