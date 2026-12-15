# SCRUM-296: HLD kiến trúc tổng thể

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S02: HLD] https://bro73.atlassian.net/browse/SCRUM-296 |
| PR | https://github.com/KnowPathAI/knowpath-ai/pull/7 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh |
| Version hiện tại | 7 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-14 | Từ Phúc Nguyên | Bản đầu |
| 2 | 2026-12-14 | Từ Phúc Nguyên | Thêm cách làm, phương án và đánh đổi của từng quyết định, quá trình vẽ sơ đồ |
| 3 | 2026-12-14 | Từ Phúc Nguyên | Sắp lại theo khuôn work doc cho task thiết kế |
| 4 | 2026-12-14 | Từ Phúc Nguyên | Gộp mục sơ đồ vào kết quả, gộp mục PR khác vào mục PR, theo khuôn 3.3 đã bổ sung |
| 5 | 2026-12-14 | Từ Phúc Nguyên | Bỏ các sửa ở PR #5; chuyển việc sửa code và README theo HLD sang mục còn mở, làm ở PR này sau khi PR #5 merge |
| 6 | 2026-12-14 | Từ Phúc Nguyên | PR #5 đã merge vào `dev`; thêm phần sửa code và README S01 vào PR này |
| 7 | 2026-12-14 | Từ Phúc Nguyên | Mục PR chỉ giữ PR của task này |

Task viết HLD cho toàn hệ thống: chia trách nhiệm giữa `services/core` (Spring Boot) và
`services/ai` (FastAPI), service nào giữ dữ liệu nào, hai service giao tiếp ra sao, bảo mật, lỗi và
retry, triển khai.

## 1. Kết quả

| Thành phần | Nội dung |
|---|---|
| [`../hld.md`](../hld.md) (v0.2) | 8 quyết định kiến trúc, kiến trúc tổng thể, ranh giới Java/Python, nguồn sự thật của dữ liệu, bảo mật, lỗi và retry, triển khai, việc cần làm theo HLD, việc còn mở |
| `../hld/architecture.png` | Xếp theo lớp từ trên xuống: giao diện, ALB, dịch vụ (`core` xanh dương, `ai` xanh lá, mỗi bên 6 ô), dữ liệu và hàng đợi (kho dữ liệu màu vàng, RabbitMQ màu tím), dịch vụ ngoài màu cam. Mỗi service nối tới đúng kho nó dùng. CloudFront chỉ có ở sơ đồ triển khai |
| `../hld/boundary.png` | Hai cột `core` và `ai`, năm điểm giao tiếp ở giữa; nhãn mũi tên chỉ giữ `REST nội bộ`, `job / event`, `presigned URL`, `MCP` |
| `../hld/deployment.png` | Icon AWS chuẩn; khung lồng theo thứ bậc AWS Cloud, Region ap-southeast-1, VPC, subnet, ECS; ALB trong public subnet; S3, Bedrock, SES, CloudWatch, Secrets Manager ngoài VPC; đường mảnh, màu theo loại, có chú giải |

Sơ đồ vẽ bằng draw.io (bản desktop để xuất PNG). Repo chỉ giữ ảnh `.png`; file nguồn `.drawio`
không đưa vào repo. Muốn sửa sơ đồ thì vẽ lại.

## 2. Cách làm

| # | Ngày | Bước |
|---|---|---|
| 1 | 2026-12-06 | Đọc đề cương SP27_TamTTT_KnowPathAI và mô tả SCRUM-296 |
| 2 | 2026-12-11 | Viết bản nháp HLD 0.1: `hld.md` và 7 sơ đồ (kiến trúc, ranh giới, 5 sequence diagram: upload đến index, hỏi đáp có trích dẫn, wiki ingest, quiz và FSRS, tạo slide). Bản nháp cho trình duyệt gọi thẳng `ai` |
| 3 | 2026-12-11 → 2026-12-14 | Rà từng quyết định theo danh sách câu hỏi thiết kế, từ gốc ra ngọn: có giữ hai service không, trình duyệt gọi `ai` trực tiếp hay qua core, ai giữ dữ liệu, `ai` lấy dữ liệu bằng cách nào, vị trí cổng MCP, đường đi của khóa BYOK, có dùng RabbitMQ không, graph tính ở đâu |
| 4 | 2026-12-12 | Xem cấu trúc khoảng 15 dự án RAG mã nguồn mở: đa số dùng một ngôn ngữ backend, ít dự án có người dùng tách Java và Python. Đọc lại đề cương: FastAPI giữ phần AI (kể cả MCP server), Spring Boot giữ nghiệp vụ, RabbitMQ cho việc chạy nền |
| 5 | 2026-12-14 | Viết `hld.md` 0.2. Đối chiếu phần bảo mật với code ở PR #5: `TokenIssuer.java`, `application.yml`, `services/ai/app/common/auth.py`. `auth.py` đã kiểm token nội bộ, chỉ chú thích còn viết theo chiều `ai` gọi ngược core |
| 6 | 2026-12-14 | Bỏ 5 sequence diagram (mục 5); thêm các mục Jira yêu cầu: nguồn sự thật của dữ liệu, bảo mật, lỗi và retry, triển khai |
| 7 | 2026-12-14 | Sau khi PR #5 merge vào `dev`, sửa chú thích, README và `CODEOWNERS` của S01 cho khớp HLD (mục 7) |
| 8 | 2026-12-14 | Vẽ lại ba sơ đồ (mục 8), chạy validator draw.io và xem ảnh xuất ra sau mỗi lần sửa |

AI hỗ trợ: Claude Code soạn bản nháp `hld.md`, liệt kê phương án cho từng quyết định, khảo sát dự
án mã nguồn mở và sinh sơ đồ; người làm chọn từng quyết định, đối chiếu với đề cương và code, kiểm
tra ảnh sơ đồ.

## 3. Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi | Hệ quả |
|---|---|---|---|---|
| Hai service: Spring Boot và FastAPI, Python nắm luồng AI | All-Python; all-Java (embedding, rerank, Whisper qua API ngoài); Java với Python mỏng chỉ chạy model (`/parse`, `/transcribe`, `/embed`, `/rerank`) | Nhóm viết Java tốt hơn Python; Whisper, BGE-M3, cross-encoder, parse PDF là thư viện Python; khớp đề cương; giữ được code Java đã dựng. All-Python buộc cả nhóm viết Python; all-Java phải đổi cam kết model local trong đề cương và vướng giới hạn dung lượng của API với video dài; Python mỏng đưa phần lớn logic AI sang thư viện Java non hơn | Hai CI, hai image, hợp đồng API giữa hai bên, auth nội bộ, debug qua hai log | Java: nghiệp vụ, dữ liệu, quyền. Python: luồng AI |
| Người dùng chỉ gọi core; chat đi qua core (SSE relay) | Trình duyệt gọi thẳng `ai` cho chat, `ai` tự kiểm JWT | Kiểm quyền một nơi; `ai` không cần kiểm JWT người dùng hay hỏi core về quyền. Giữ URL frontend (`/api/v1/...`) ổn định và API của `ai` là hợp đồng riêng, nên tách service sau này chỉ cần đổi luật route của ALB | Core phải relay SSE, thêm một hop (vài mili-giây, nhỏ so với thời gian gọi LLM) | Web chỉ biết core; core cần Redis pub/sub khi chạy nhiều instance |
| Python không đụng PostgreSQL; Flyway chỉ ở core | `ai` có schema riêng (Alembic) cho wiki, chat, quiz, learner memory | Dữ liệu người dùng ở một nơi, một công cụ migration, dễ backup và debug. Schema riêng là microservice thật, cắt wiki, chat, learning giữa hai nơi | Core phải gửi đủ ngữ cảnh cho mỗi request | Python chỉ ghi OpenSearch và file S3 do AI sinh, không có migration |
| Core đẩy ngữ cảnh vào, `ai` trả kết quả ra, `ai` không gọi ngược core (ngoại lệ duy nhất: lấy JWKS) | `ai` tự lấy dữ liệu từ core; `ai` có database riêng | Không có đường gọi ngược; `ai` gần như không có trạng thái; quyền và revision luôn ở core (wiki agent chỉ đề xuất, core lưu thành revision) | Request lớn hơn; core phải biết `ai` cần ngữ cảnh gì cho từng việc | Java dựng ngữ cảnh và lưu kết quả |
| Cổng MCP ở core, gọi `ai` cho `search` và `ask` | MCP ở Python như đề cương, cho Python gọi ngược một API nội bộ hẹp | `read_page`, `write_page`, token đọc/ghi và revision là dữ liệu và quyền của core; không cần đường gọi ngược | Lệch đề cương ở vị trí cổng (logic `search`, `ask` vẫn ở Python) | Package `com.kpa.core.mcp` (Sprint 1); module `mcp` của ai chỉ còn `search`, `ask` |
| Khóa BYOK: core giải mã, gửi kèm từng request đồng bộ; job nền dùng provider của hệ thống, không mang khóa người dùng | `ai` tự hỏi core lấy khóa, có cache | Không có đường gọi ngược; khóa không nằm lại ở Python | Khóa đã giải mã đi trên mạng nội bộ ở mỗi request; `ai` không được log nội dung request, mạng giữa hai service không mở ra ngoài | `rules/coding-rules.md` mục 4.2: khóa chỉ trong bộ nhớ của request |
| RabbitMQ từ đầu: core gửi `job.*`, worker Python gửi `event.*`; việc ngắn (chat, quiz) gọi REST | Việc chạy lâu gọi REST rồi chạy nền trong tiến trình, thêm RabbitMQ sau | Job không mất khi restart; có retry và dead-letter; không cần callback HTTP từ `ai` về core; khớp đề cương và task khung worker K1.4 | Thêm một hạ tầng phải dựng và học | Worker nằm trong `services/ai`, cùng image, khác lệnh chạy; trạng thái job do core giữ |
| Graph (F25) tính ở core từ bảng trang và wikilink | Python trích khái niệm bằng LLM rồi nối | Là phép tính trên dữ liệu có sẵn, không cần AI | Chưa có trích khái niệm tự động; nếu cần thì làm thành tính năng AI riêng | |
| Mọi chỗ core gọi `ai` đi qua interface `AiEngineClient` | Module gọi HTTP sang `ai` trực tiếp | Module nghiệp vụ không biết Python nằm đâu; đổi cách gọi hay tách service thì module không phải sửa | Thêm một lớp interface | Package `com.kpa.core.ai` (Sprint 1), đã gán trong `CODEOWNERS` |
| Token nội bộ: RS256, `aud=kpa-internal`, sống 1 phút, mang `sub`, `workspace_id`, `roles`; JWT người dùng sống 15 phút | | Giữ đúng code đã có ở PR #5 (`TokenIssuer.java`, `application.yml`, `auth.py`) | Core phải cấp token mới cho mỗi lần gọi `ai` | `ai` lấy `workspace_id` từ token, không từ body; mọi truy vấn OpenSearch lọc theo đó |
| Worker thử lại 3 lần, hết lượt thì tự phát `event.job.failed` rồi vào dead-letter queue | Core đọc dead-letter queue để đổi trạng thái | RabbitMQ không tự tạo event nghiệp vụ khi chuyển vào dead-letter queue; để worker phát thì core đổi `FAILED` đúng một lần theo `jobId` và `attempt` | Worker phải phát được event trước khi vào hàng lỗi; nếu worker chết hẳn thì chỉ còn cảnh báo vận hành | Giá trị 3 chỉnh khi làm khung worker (K1.4) |
| Triển khai ở region ap-southeast-1 (Singapore) | | Chưa chốt lý do; chốt cùng cấu hình mạng ở Sprint 1 | | Cấu hình mạng chi tiết và nơi giữ secrets chốt ở Sprint 1 |

## 4. Chỗ khác với đề cương

| Chỗ | Đề cương | HLD |
|---|---|---|
| MCP server | Nằm ở FastAPI | Cổng MCP ở `core`, gọi `ai` cho `search` và `ask` |
| Dữ liệu của `ai` | Không ghi rõ | `ai` không đụng PostgreSQL; core đẩy ngữ cảnh vào, `ai` trả kết quả ra |

Reviewer cần xác nhận hai điểm này trước, vì chúng đổi cách chia việc giữa người làm Java và người
làm Python.

## 5. Phạm vi đã đổi

Description gốc của SCRUM-296 yêu cầu sequence diagram cho 4–5 luồng chính (upload đến index, hỏi
đáp có citation, wiki ingest, quiz và FSRS, tạo slide) và tiêu chí "mỗi luồng chính có sequence
diagram". HLD không giữ các sơ đồ này: HLD trả lời hệ thống gồm gì và ranh giới ở đâu, còn từng bước
gọi API là việc của LLD (S08, `docs/lld/`, mỗi luồng một file). Description SCRUM-296 đã sửa: bỏ
dòng output và dòng nghiệm thu về sequence diagram, ghi rằng phần đó thuộc S08.

## 6. Kiểm tra đã chạy

| Kiểm tra | Kết quả |
|---|---|
| Validator draw.io cho `architecture`, `boundary`, `deployment` | 0 lỗi ở bản cuối; ảnh PNG xuất ra đã xem lại |
| Đối chiếu số liệu token trong `hld.md` với `TokenIssuer.java`, `application.yml`, `auth.py` | Khớp |
| `./mvnw test` trên `services/core` sau khi sửa chú thích | Qua |
| `ruff check` trên `services/ai` | 2 lỗi dòng quá dài ở `config.py`, `errors.py`, có sẵn trên `dev` từ PR #5, không thuộc task này |

## 7. PR

| PR | Nội dung |
|---|---|
| [#7](https://github.com/KnowPathAI/knowpath-ai/pull/7) | `hld.md`, ba sơ đồ, work doc này. Sửa phần S01 cho khớp HLD, không đổi logic: docstring `auth.py` và Javadoc `TokenIssuer`, `SecurityConfiguration` (core cấp token nội bộ, `ai` chỉ kiểm); docstring các module `mcp`, `learning`, `wiki_agent` của `ai`; bỏ cấu hình `core_base_url` không dùng; README `services/ai`, `services/core`, `docs/api`; `CODEOWNERS` cho `com.kpa.core.ai` và `com.kpa.core.mcp` |

## 8. Còn mở

Theo mục 8 và 9 của [`../hld.md`](../hld.md):

| Mục | Khi nào |
|---|---|
| Rà lại `modules/` của `services/ai` theo bảng ranh giới | Khi có module đầu tiên |
| `AiEngineClient`, cổng MCP, relay SSE ở core | Sprint 1 |
| Định dạng `job.*` và `event.*` | Cùng khung worker (K1.4) |
| Danh sách endpoint của `ai` | Cùng API contract (S04) |
| Nơi giữ khóa mã hóa BYOK | Sprint 1, cùng triển khai AWS |
| Sơ đồ dữ liệu chi tiết | `docs/db/` (S03) |
| Người review: Jira ghi Minh, Khoa, Tuấn; PR và file này ghi Minh | Chốt trước khi merge PR #7 |
