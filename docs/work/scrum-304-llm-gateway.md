# SCRUM-304 · LLM Gateway stub

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S10: gateway] LLM Gateway stub (mock, Ollama, model free) — [SCRUM-304](https://bro73.atlassian.net/browse/SCRUM-304) |
| PR | Xem mục PR |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Hồng Minh Dương |
| Version hiện tại | 2 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-21 | Từ Phúc Nguyên | Bản đầu |
| 2 | 2026-12-22 | Từ Phúc Nguyên | Thay adapter tự viết bằng thư viện LiteLLM, tách lại module, siết xử lý khóa, gọi thử model thật |

## Task làm gì

Mọi module trong `services/ai` gọi LLM qua một interface chung (`chat`, `embed`, `rerank`), chọn model bằng biến môi trường, và test chạy offline.

## Kết quả

Code ở `services/ai/app/common/gateway/`, test ở `services/ai/tests/gateway/`. Cách dùng, biến môi trường, cách xử lý khóa, giới hạn đã biết và cách thêm provider ở `services/ai/README.md`, mục "LLM Gateway".

Đối chiếu với mô tả task:

| Mô tả task | Thực tế | Khớp |
|---|---|---|
| Package `llm_gateway` | `app/common/gateway/`, theo `module-owners.md` và `coding-rules.md` | Khác tên |
| Interface `chat`, `embed`, `rerank` | `LLMGateway.chat / embed / rerank`, kiểu trong `types.py` | Đủ |
| Provider `mock`, `ollama`, adapter cho một API model free; cấu hình bằng env | `mock` viết riêng; Ollama và API free đi qua một provider `litellm`, chọn vendor bằng tên model | Đủ chức năng, khác cách làm |
| Hook trace và quota để trống | `TraceHook`, `QuotaHook` async, mặc định không làm gì | Đủ |
| Unit test offline, README cách thêm provider | `tests/gateway/`, README | Đủ |
| Test với `mock` không cần mạng | Test mặc định dùng `mock`; test HTTP chỉ dùng server giả trên 127.0.0.1 | Đạt |
| Đổi provider chỉ bằng env | `KPA_LLM_PROVIDER`, `KPA_LLM_CHAT_MODEL`, `KPA_LLM_EMBED_MODEL` | Đạt |
| Test provider lỗi hoặc timeout | Lỗi HTTP, khóa sai, phản hồi hỏng, server treo | Đạt |
| Phụ thuộc S04 (Ollama trong Docker Compose) | SCRUM-298 chưa merge, nên thử bằng container Ollama riêng | Chưa thử với Compose |

Làm thêm ngoài mô tả: khóa BYOK theo request, `user_id` và `workspace_id` trong request, danh sách vendor được phép.

Tự kiểm tra: `cd services/ai && pytest tests/gateway`.

## Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi |
|---|---|---|---|
| Dùng thư viện LiteLLM để gọi vendor, giữ interface riêng ở ngoài | Tự viết adapter cho từng vendor; chạy LiteLLM Proxy thành service riêng | Không phải tự viết và bảo trì adapter; có sẵn nền cho fallback và retry ở F37; module gọi không phụ thuộc LiteLLM | Dependency lớn, import chậm; phải tắt các hành vi mặc định (đọc `.env`, cache client chứa khóa, retry ngầm) |
| Ghim đúng `litellm==1.114.2` | Cho phép khoảng phiên bản | Bản 1.82.7 và 1.82.8 trên PyPI từng bị cài mã độc | Nâng phiên bản phải xem lại bằng tay; test HTTP bắt thay đổi hành vi |
| Danh sách vendor được phép | Nhận mọi tên model LiteLLM hiểu | Tên lạ bị LiteLLM đoán vendor hoặc hiểu là URL, khóa có thể đi sai nơi | Thêm vendor phải sửa một dòng |
| Khóa và địa chỉ cấu hình đi theo cặp; khóa của request chỉ tới địa chỉ mặc định của vendor | Dùng chung linh hoạt | Tránh gửi khóa sang server khác | Server tương thích OpenAI riêng chưa dùng được khóa BYOK |
| `rerank` là cosine trên embedding | Endpoint rerank riêng | Ollama không có endpoint rerank; giữ đủ ba thao tác | Chất lượng thấp hơn cross-encoder |
| Model embedding mặc định `ollama/bge-m3` (1024 chiều) | `nomic-embed-text` | Khớp HLD | Chưa đo chất lượng tiếng Việt; module retrieval cần chốt model trước khi index tài liệu thật |
| Không retry, không fallback | Làm luôn trong gateway | Thuộc phạm vi F37 | Lỗi tạm thời trả thẳng về caller |

## Kiểm tra đã chạy

Trong `services/ai` (Python 3.12.12):

| Lệnh | Kết quả |
|---|---|
| `ruff format .`, `ruff check .` | Đạt |
| `mypy app tests` | Đạt |
| `pytest` | 70 test đạt, 1 bỏ qua (test gọi model thật); độ phủ nhánh của gateway 100% |
| `pytest tests/gateway/test_live.py`, Ollama (`qwen3:0.6b`, `bge-m3`) | Đạt cả `chat`, `embed`, `rerank` |
| `pytest tests/gateway/test_live.py`, Gemini free (`gemini-3.5-flash-lite`, `gemini-embedding-001`) | Đạt cả `chat`, `embed`, `rerank` |

OpenRouter free: `chat` gọi được với một số model; model embedding free của OpenRouter đang lỗi nên không kiểm tra được `embed`.

Chưa chạy: Ollama qua Docker Compose, vendor `openai`, `anthropic`, `groq` với khóa thật, đo tải.

AI hỗ trợ: Claude Code viết code, test, tài liệu và review chéo; người làm kiểm tra bằng các lệnh ở bảng trên.

## PR

Ghi trong mô tả PR (vào `dev`).

## Còn mở

| Việc | Khi nào |
|---|---|
| Sửa description Jira: package `app/common/gateway`, người review theo trường Reviewer | Trước khi chuyển Done |
| Nối trace và quota thật vào hook; retry, fallback, streaming; chia batch | F37 hoặc khi module đầu tiên cần |
| Lời gọi `/api/show` đồng bộ của LiteLLM với Ollama | Trước khi chạy Ollama ở môi trường nhiều người dùng |
| Chốt model embedding | Trước khi module retrieval index tài liệu thật |
| Thử với Ollama trong Docker Compose | Sau khi SCRUM-298 merge |
