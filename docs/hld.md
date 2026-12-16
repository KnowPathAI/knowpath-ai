# HLD: kiến trúc tổng thể KnowPath AI

| Thông tin        | Nội dung                                                    |
| ---------------- | ----------------------------------------------------------- |
| Task             | [KPA S02: HLD] https://bro73.atlassian.net/browse/SCRUM-296 |
| Người làm docs   | Từ Phúc Nguyên                                              |
| Người review     | Dương Hồng Minh                                             |
| Trạng thái       | **Bản nháp, chưa review**                                   |
| Version hiện tại | 0.3                                                         |

| Version | Người làm docs | Thay đổi                                                                                                                        |
| ------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 0.1     | Từ Phúc Nguyên | Bản nháp đầu: sơ đồ tổng thể và ranh giới                                                                                       |
| 0.2     | Từ Phúc Nguyên | Mọi request vào core, Python không đụng PostgreSQL, ngữ cảnh vào và kết quả ra, cổng MCP ở core, khóa BYOK, RabbitMQ            |
| 0.3     | Từ Phúc Nguyên | Theo review của Minh: job nền không dùng BYOK, worker phát `event.job.failed` khi hết retry, mỗi service chỉ nhận đúng audience |

Ảnh sơ đồ nằm trong [`hld/`](hld/).
Tài liệu này bám đề cương đã nộp (SP27_TamTTT_KnowPathAI): hai service backend, Spring Boot cho phần nghiệp vụ, FastAPI cho phần AI, RabbitMQ cho việc chạy nền.

## 1. Quyết định kiến trúc

| #   | Quyết định                                                                                                                           | Lý do                                                                                          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| 1   | Hai service: `services/core` (Spring Boot) và `services/ai` (FastAPI)                                                                | Nhóm quen Java; Whisper, BGE-M3, rerank, parse tài liệu chỉ thuận tiện ở Python; khớp đề cương |
| 2   | Người dùng chỉ gọi core. Chat đi qua core (SSE relay). `ai` chỉ nhận request nội bộ từ core                                          | Kiểm quyền ở một nơi; URL frontend ổn định nên đổi route phía sau không sửa frontend           |
| 3   | Java giữ trạng thái và quyền; Python giữ suy luận và pipeline AI. Python không đụng PostgreSQL, Java không đụng OpenSearch hay model | Dữ liệu một nơi, một công cụ migration                                                         |
| 4   | Mẫu giao tiếp: core đẩy ngữ cảnh vào, ai trả kết quả ra, core lưu. `ai` không gọi ngược core                                         | Không có đường gọi ngược; `ai` gần như không có trạng thái                                     |
| 5   | Cổng MCP ở core, gọi `ai` cho `search` và `ask`                                                                                      | Token đọc/ghi, quyền, revision đều ở Java                                                      |
| 6   | Khóa BYOK: core giải mã và gửi kèm từng request đồng bộ; `ai` không lưu, không log. Job nền không dùng BYOK                          | Không cần đường gọi ngược để lấy khóa                                                          |
| 7   | RabbitMQ cho việc chạy lâu: core gửi `job.*`, worker Python xử lý rồi gửi `event.*`, core nhận và lưu                                | Job không mất khi restart; có retry và dead-letter; đã cam kết trong đề cương                  |
| 8   | Graph (F25) tính ở core từ bảng trang và wikilink, cộng dữ liệu học                                                                  | Là phép tính trên dữ liệu sẵn có, không cần AI                                                 |

## 2. Kiến trúc tổng thể

![Kiến trúc tổng thể](hld/architecture.png)

| Thành phần      | Vai trò                                                                                                                                                                    |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`      | React SPA. Gọi REST tới core, nhận tiến độ qua SSE                                                                                                                         |
| ALB             | Cửa vào: mọi request tới core                                                                                                                                              |
| `services/core` | Spring Boot, modular monolith. Tài khoản, quyền, dữ liệu nghiệp vụ, wiki và revision, học tập (FSRS), thông báo, quản trị, cổng MCP, relay chat. **Chủ sở hữu PostgreSQL** |
| `services/ai`   | FastAPI. Parse, OCR, Whisper, embedding, rerank, retrieval, chat, wiki agent, sinh nội dung, LLM Gateway. **Chủ sở hữu OpenSearch và file S3 do AI sinh**                  |
| Worker          | Tiến trình của `services/ai`, cùng image, khác lệnh chạy, nhận job từ RabbitMQ                                                                                             |
| PostgreSQL      | Dữ liệu nghiệp vụ. Migration chỉ bằng Flyway ở core; Python không có bảng nên không có migration                                                                           |
| OpenSearch      | Chunk, vector (BGE-M3), BM25, trang wiki đã index                                                                                                                          |
| Redis           | Cache, pub/sub cho SSE khi chạy nhiều instance                                                                                                                             |
| RabbitMQ        | `job.*` (core gửi), `event.*` (ai trả), retry, DLQ                                                                                                                         |
| S3 / MinIO      | File gốc, bản parse, slide, video. Local dùng MinIO                                                                                                                        |
| Dịch vụ ngoài   | LLM provider (Bedrock, OpenAI, Ollama), Langfuse, Amazon SES, bot Telegram/Discord                                                                                         |

## 3. Ranh giới Java và Python

![Ranh giới trách nhiệm](hld/boundary.png)

Hai service giao tiếp theo năm điểm (khung giữa của sơ đồ): REST nội bộ chỉ chiều core gọi ai; RabbitMQ chiều ngược lại; ngữ cảnh vào và kết quả ra; khóa BYOK đi kèm request; lỗi `problem+json` có `code` và `X-Request-Id` xuyên suốt ([coding-rules.md](rules/coding-rules.md)).

Phần gọi `ai` trong core nằm sau một interface (`AiEngineClient`), để module nghiệp vụ không biết Python nằm đâu. Sau này đổi hay tách thì module không phải sửa.

## 4. Nguồn sự thật của dữ liệu

Mỗi loại dữ liệu chỉ có **một** service được ghi. Service kia chỉ đọc qua dữ liệu core gửi kèm, không đọc trực tiếp kho của service khác.

| Dữ liệu                                                                   | Nơi lưu      | Service được ghi                   | Ghi chú                                                                    |
| ------------------------------------------------------------------------- | ------------ | ---------------------------------- | -------------------------------------------------------------------------- |
| Tài khoản, workspace, thành viên, vai trò, lời mời                        | PostgreSQL   | core                               |                                                                            |
| Metadata nguồn và trạng thái job (`PENDING → PARSING → INDEXED / FAILED`) | PostgreSQL   | core                               | Worker báo trạng thái qua `event.*`, core ghi                              |
| File gốc người dùng tải lên                                               | S3           | core                               | Core cấp presigned URL, trình duyệt tải thẳng lên S3                       |
| Chunk, vector, chỉ mục BM25 của nguồn                                     | OpenSearch   | ai                                 | Core không đọc ghi                                                         |
| Bản parse, slide, video do AI sinh                                        | S3           | ai                                 | Core chỉ cấp link tải                                                      |
| Trang wiki, revision, wikilink                                            | PostgreSQL   | core                               | `ai` chỉ đề xuất nội dung; core kiểm quyền rồi lưu revision (giữ rollback) |
| Chỉ mục tìm kiếm của trang wiki                                           | OpenSearch   | ai                                 | Core gửi job để `ai` index sau khi lưu revision                            |
| Hội thoại, tin nhắn, citation                                             | PostgreSQL   | core                               | Core relay stream từ `ai` rồi lưu                                          |
| Quiz, bài làm, thẻ và lịch FSRS, learner memory                           | PostgreSQL   | core                               | `ai` chỉ sinh câu hỏi và chấm tự luận, không giữ trạng thái học            |
| Đồ thị tri thức (F25)                                                     | Tính khi cần | core                               | Từ bảng trang, wikilink và dữ liệu học                                     |
| Khóa BYOK (mã hóa), cấu hình model, quota, nhật ký kiểm duyệt             | PostgreSQL   | core                               | Khóa giải mã ở core và gửi kèm từng request                                |
| Cache, kênh SSE giữa các instance                                         | Redis        | core                               |                                                                            |
| Hàng đợi `job.*`, `event.*`                                               | RabbitMQ     | core gửi `job.*`, ai gửi `event.*` | Mỗi loại một bên gửi                                                       |
| Trace, token, chi phí LLM                                                 | Langfuse     | ai                                 |                                                                            |

## 5. Bảo mật

| Chủ đề         | Thiết kế                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Đăng nhập      | Core cấp JWT truy cập (RS256, sống 15 phút). Trình duyệt chỉ gọi core                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Phân quyền     | Core kiểm vai trò trong workspace cho mọi request, kể cả chat và MCP. `ai` không tự kiểm quyền người dùng                                                                                                                                                                                                                                                                                                                                                                                                |
| Token nội bộ   | Với mỗi lần gọi `ai`, core cấp token riêng (`aud=kpa-internal`, sống 1 phút, mang `sub`, `workspace_id`, `roles`). `ai` kiểm chữ ký bằng JWKS của core (khóa công khai, có cache), không nhận JWT người dùng. Mỗi service chỉ nhận đúng audience của mình: core chỉ nhận token người dùng cho API nghiệp vụ, `ai` chỉ nhận `aud=kpa-internal`. Kiểm tra claim và test cho việc này làm ở task triển khai bảo mật                                                                                         |
| Cô lập dữ liệu | `ai` lấy `workspace_id` và phạm vi tìm kiếm từ token do core ký, không từ nội dung request. Mọi truy vấn OpenSearch phải lọc theo đó                                                                                                                                                                                                                                                                                                                                                                     |
| Khóa BYOK      | Mã hóa khi lưu ở core. Chỉ request đồng bộ (chat, hỏi đáp) mang khóa BYOK: core giải mã lúc gọi, gửi kèm request tới `ai`; `ai` chỉ giữ trong bộ nhớ của request, không log, không lưu. **Job nền (RabbitMQ) không mang khóa người dùng**: job dùng provider do hệ thống cấu hình (khóa nằm trong secret của worker). Nếu sau này job nền cần BYOK thì phải có thiết kế riêng, tuyệt đối không đưa khóa đã giải mã vào payload job, log hay DLQ. Nơi giữ khóa mã hóa chốt cùng triển khai AWS (Sprint 1) |
| MCP và bot     | Token riêng cho từng workspace, tách quyền đọc và ghi, đi qua cổng MCP ở core                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Upload         | Presigned URL ngắn hạn, giới hạn 50 MB, core kiểm loại file khi gọi `complete`                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Mạng           | `ai`, PostgreSQL, OpenSearch, Redis, RabbitMQ nằm trong subnet riêng; chỉ ALB và CloudFront ra Internet                                                                                                                                                                                                                                                                                                                                                                                                  |

Ngoại lệ duy nhất với quy tắc "`ai` không gọi core": lấy khóa công khai từ JWKS của core để kiểm chữ ký. Đây là dữ liệu công khai, có cache, không phải gọi nghiệp vụ.

## 6. Lỗi và retry

| Tình huống                             | Xử lý                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lỗi trả về client                      | `application/problem+json` có `code` và `X-Request-Id` ([coding-rules.md](rules/coding-rules.md) mục 6)                                                                                                                                                                                                                                                                                   |
| core gọi `ai` bị timeout hoặc lỗi      | Có timeout. Chỉ tự thử lại thao tác đọc (idempotent); thao tác sinh nội dung không tự thử lại, trả lỗi để người dùng bấm lại                                                                                                                                                                                                                                                              |
| Chat đang stream thì `ai` hoặc LLM lỗi | Core gửi sự kiện lỗi qua SSE, trình duyệt hiện lỗi và cho hỏi lại. Tin nhắn dở không lưu như câu trả lời hoàn chỉnh                                                                                                                                                                                                                                                                       |
| Job nền lỗi                            | Worker thử lại 3 lần; hết lượt thì worker tự phát `event.job.failed` (mang `jobId`, `attempt`, lý do) rồi mới chuyển message vào dead-letter queue. Core nhận `event.job.failed`, đặt `FAILED` đúng một lần theo `jobId` và `attempt`; người dùng thử lại bằng tay thì tạo `attempt` mới. Dead-letter queue chỉ để điều tra và cảnh báo vận hành, core không dựa vào nó để đổi trạng thái |
| Job và event bị gửi hai lần            | Xử lý idempotent: khóa theo `jobId` / `sourceId`, ghi lại kết quả đã xử lý. Chạy lại không tạo trùng chunk hay revision                                                                                                                                                                                                                                                                   |
| Core nhận `event.*` lỗi                | Từ chối kèm requeue có giới hạn, quá giới hạn vào dead-letter queue; có cảnh báo cho người vận hành                                                                                                                                                                                                                                                                                       |
| LLM provider lỗi hoặc hết quota        | LLM Gateway chuyển sang provider dự phòng nếu có; không thì trả `code` riêng để frontend báo người dùng đổi model hoặc kiểm tra khóa                                                                                                                                                                                                                                                      |
| Trình duyệt mất kết nối SSE            | Tự nối lại; trạng thái job lấy từ core (PostgreSQL) nên không mất                                                                                                                                                                                                                                                                                                                         |

Số lần thử lại (3), timeout và giới hạn vào dead-letter là giá trị mặc định ban đầu, chỉnh khi làm khung worker (K1.4).

## 7. Triển khai

![Triển khai](hld/deployment.png)

Môi trường local dùng `infra/docker-compose.yml` (có từ task S04): PostgreSQL, OpenSearch, Redis, RabbitMQ, MinIO thay S3, Ollama (tùy chọn). Hai service chạy trên máy dev, `ai-worker` là cùng image với `ai` nhưng khác lệnh chạy.

Sơ đồ trên là hướng lên AWS đã nêu trong đề cương, đặt ở region ap-southeast-1 (Singapore). Cấu hình mạng chi tiết và nơi giữ secrets chốt ở Sprint 1; CloudWatch nhận log và cảnh báo, Secrets Manager giữ cấu hình nhạy cảm.

## 8. Cần làm theo HLD

| Mục                               | Thay đổi                                              |
| --------------------------------- | ----------------------------------------------------- |
| `services/ai` cấu trúc `modules/` | Rà lại theo bảng ranh giới khi có module đầu tiên     |
| `services/core`                   | Thêm `AiEngineClient`, cổng MCP, relay SSE (Sprint 1) |

## 9. Việc còn mở

| Mục                            | Ghi chú                       |
| ------------------------------ | ----------------------------- |
| Định dạng `job.*` và `event.*` | Làm cùng khung worker (K1.4)  |
| Danh sách endpoint của `ai`    | Chốt cùng API contract (S04)  |
| Nơi giữ khóa mã hóa BYOK       | Sprint 1, cùng triển khai AWS |
| Sơ đồ dữ liệu chi tiết         | `docs/db/` (S03)              |
