# SCRUM-296: HLD kiến trúc tổng thể

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S02: HLD] https://bro73.atlassian.net/browse/SCRUM-296 |
| PR | https://github.com/KnowPathAI/knowpath-ai/pull/7 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh |
| Version hiện tại | 2 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-14 | Từ Phúc Nguyên | Bản đầu |
| 2 | 2026-12-14 | Từ Phúc Nguyên | Ghi cách làm, phương án đã cân nhắc và đánh đổi của từng quyết định, quá trình vẽ sơ đồ |

Task viết HLD cho toàn hệ thống: chia trách nhiệm giữa `services/core` (Spring Boot) và
`services/ai` (FastAPI), ai giữ dữ liệu nào, hai service nói chuyện với nhau ra sao, bảo mật, lỗi
và retry, triển khai. Nội dung thiết kế nằm ở [`../hld.md`](../hld.md); file này ghi lại cách ra
được thiết kế đó.

## 1. Kết quả

| Thành phần | Nội dung |
|---|---|
| [`../hld.md`](../hld.md) (v0.2) | 8 quyết định kiến trúc, kiến trúc tổng thể, ranh giới Java/Python, nguồn sự thật của dữ liệu, bảo mật, lỗi và retry, triển khai, việc cần làm theo HLD, việc còn mở |
| `../hld/architecture.png` | Kiến trúc tổng thể, vẽ theo lớp: giao diện, ALB, dịch vụ (`core`, `ai`), dữ liệu và hàng đợi, dịch vụ ngoài |
| `../hld/boundary.png` | Ranh giới trách nhiệm `core` và `ai`, năm điểm giao tiếp ở giữa |
| `../hld/deployment.png` | Triển khai dự kiến trên AWS (ap-southeast-1) bằng icon AWS chuẩn |
| PR | #7, tách từ `main`, chỉ chứa file của task này |

## 2. Cách làm

Các bước theo thứ tự thực tế. Claude Code hỗ trợ: soạn câu hỏi phỏng vấn kèm đề xuất, tra cứu dự
án mã nguồn mở bằng subagent, viết bản nháp `hld.md`, sinh sơ đồ draw.io bằng script và xuất PNG,
chỉnh PR #5/#6 cho khớp HLD, rà câu chữ. Người làm trả lời và chốt mọi quyết định, góp ý từng bản
sơ đồ và duyệt nội dung cuối.

| # | Ngày | Bước |
|---|---|---|
| 1 | 2026-12-06 | Đọc đề cương SP27_TamTTT_KnowPathAI, chia module cho 5 người, lập task Sprint 0 trên Jira. S02 giao cho Nguyên |
| 2 | 2026-12-11 | Viết bản nháp HLD 0.1 trước khi phỏng vấn: `hld.md` và 7 sơ đồ (kiến trúc, ranh giới, 5 sequence diagram: upload đến index, hỏi đáp có trích dẫn, wiki ingest, quiz và FSRS, tạo slide). Bản nháp có 10 quyết định chọn tạm, trong đó trình duyệt gọi thẳng `ai` |
| 3 | 2026-12-11 | Phỏng vấn vòng 1 (grilling): trình duyệt gọi `ai` trực tiếp hay qua core, ai giữ dữ liệu nghiệp vụ, worker thuộc codebase nào. Người làm chọn gọi trực tiếp, và hỏi lại: Python sửa gì cũng phải qua Spring Boot à, vì sao cần RabbitMQ, vì sao phải tách repo AI |
| 4 | 2026-12-12 | Vòng 2, câu gốc: có nên giữ hai service. So ba cách chia (Python chỉ tính toán, mỗi service một database, gộp một service Python). Subagent tra khoảng 15 dự án RAG mã nguồn mở: đa số dùng một ngôn ngữ backend, hiếm dự án có người dùng tách Java và Python. So thêm all-Python, Java với Python mỏng (4 endpoint), và Python nắm luồng AI |
| 5 | 2026-12-12 | Đọc lại đề cương: đề cương đã ghi FastAPI giữ "mọi thứ liên quan đến AI" (kể cả MCP server), Spring Boot giữ nghiệp vụ, RabbitMQ cho việc chạy nền. Hướng hai service với Python nắm luồng AI khớp đề cương |
| 6 | 2026-12-14 | Vòng 3: chốt hướng hai service, chủ sở hữu dữ liệu, vị trí cổng MCP, đường đi của khóa BYOK, giữ RabbitMQ, nơi tính graph |
| 7 | 2026-12-14 | Viết `hld.md` 0.2. Đối chiếu phần bảo mật với code đã dựng ở PR #5: `TokenIssuer.java` (RS256, `aud=kpa-internal`, TTL nội bộ 1 phút, JWT người dùng 15 phút) và `services/ai/app/common/auth.py`. Phát hiện `auth.py` đã kiểm token nội bộ sẵn, chỉ chú thích còn viết theo chiều `ai` gọi ngược core |
| 8 | 2026-12-14 | Bỏ 5 sequence diagram khỏi HLD và sửa description SCRUM-296 (mục 5). Bổ sung các mục Jira yêu cầu: nguồn sự thật của dữ liệu, bảo mật, lỗi và retry, triển khai |
| 9 | 2026-12-14 | Chỉnh PR #5 và #6 cho khớp HLD (mục 6) |
| 10 | 2026-12-14 | Vẽ lại ba sơ đồ nhiều lần theo góp ý (mục 8) |
| 11 | 2026-12-14 | Rà câu chữ: bỏ chữ "grilling", câu kể chuyện thảo luận, tham chiếu dự án ngoài không cần thiết |

## 3. Quyết định và đánh đổi

Bảng này ghi phương án đã cân nhắc trong lúc phỏng vấn. Chỗ ghi "chưa có ghi nhận" là không có
phương án khác được đem ra so.

### 3.1. Hai service: Spring Boot và FastAPI

| Mục | Nội dung |
|---|---|
| Bối cảnh | Người làm hỏi: nếu tách mà Java làm khó hơn thì thà gộp một service |
| Phương án | (a) All-Python, một service. (b) All-Java, embedding, rerank, Whisper chuyển sang API ngoài. (c) Java với Python mỏng chỉ chạy model (`/parse`, `/transcribe`, `/embed`, `/rerank`). (d) Hai service, Python nắm luồng AI |
| Chọn | (d) |
| Được | Nhóm viết nghiệp vụ bằng Java đã quen; phần AI dùng thẳng thư viện Python (Whisper, BGE-M3, cross-encoder, parse PDF); khớp đề cương; giữ code Java đã dựng (JWT, JWKS, mã lỗi, Spotless) |
| Mất | Hai CI, hai image, hợp đồng API giữa hai bên, auth nội bộ, debug qua hai log (theo `X-Request-Id`) |
| Vì sao loại phương án khác | (a) cả nhóm phải viết Python và bỏ phần Java đã dựng; người làm xác nhận Java bắt buộc vì nhóm thuần Java hơn. (b) phải sửa cam kết BGE-M3, cross-encoder, Whisper trong kế hoạch; video dài vướng giới hạn của API. (c) người làm muốn phần AI quan trọng nằm ở Python, không để Python quá mỏng |
| Hệ quả | Java: nghiệp vụ, dữ liệu, quyền. Python: luồng AI. Web: không đổi, chỉ gọi core |

### 3.2. Người dùng chỉ gọi core, chat đi qua core (SSE relay)

| Mục | Nội dung |
|---|---|
| Bối cảnh | Bản nháp 0.1 và câu trả lời đầu của người làm: trình duyệt gọi thẳng `ai`, `ai` tự kiểm JWT |
| Phương án | (a) Gọi thẳng `ai` cho chat. (b) Mọi request qua core, core relay luồng SSE |
| Chọn | (b), người làm chốt "cho mọi thứ qua Java ban đầu, AI chỉ chạy phần bên trong" |
| Được | Kiểm quyền một nơi; `ai` không cần kiểm JWT người dùng hay hỏi core về quyền; một quy tắc dễ nhớ cho cả nhóm |
| Mất | Core phải relay SSE, thêm một hop (vài mili-giây, nhỏ so với thời gian gọi LLM) |
| Lo ngại đã trả lời | Người làm hỏi sau này tách microservice có phải viết lại toàn bộ API không. Không, nếu giữ URL frontend ổn định (`/api/v1/...`) và API của `ai` là hợp đồng riêng; khi cần chỉ đổi luật route của ALB |
| Hệ quả | Java: relay SSE, Redis pub/sub khi nhiều instance. Python: chỉ nhận request nội bộ. Web: chỉ biết core |

### 3.3. Python không đụng PostgreSQL, Flyway chỉ ở core

| Mục | Nội dung |
|---|---|
| Phương án | (a) Core giữ toàn bộ PostgreSQL. (b) `ai` có schema riêng (Alembic) cho wiki, chat, quiz, learner memory, kiểu microservice nhẹ |
| Chọn | (a) |
| Được | Dữ liệu người dùng ở một nơi, một công cụ migration, dễ backup và debug |
| Mất | Core phải gửi đủ ngữ cảnh cho mỗi request, request lớn hơn |
| Vì sao loại (b) | Là microservice thật, người làm không muốn code theo kiểu đó; wiki, chat, learning bị cắt giữa hai nơi; hai công cụ migration |
| Hệ quả | Java: mọi bảng và migration. Python: chỉ OpenSearch và file S3 do AI sinh, không có migration (đã ghi vào `coding-rules.md` mục 3.9) |

### 3.4. Core đẩy ngữ cảnh vào, `ai` trả kết quả ra, `ai` không gọi ngược core

| Mục | Nội dung |
|---|---|
| Bối cảnh | Người làm hỏi: nếu Python nắm phần AI thì Python phải gọi ngược về Java à |
| Phương án | (1) Python tự lấy dữ liệu từ Java (gọi ngược nhiều lần). (2) Python có database riêng. (3) Java đẩy sẵn ngữ cảnh vào request, Python trả kết quả, Java lưu |
| Chọn | (3) |
| Được | Không có đường gọi ngược; `ai` gần như không có trạng thái; quyền và revision luôn ở Java (wiki agent chỉ đề xuất nội dung, core lưu thành revision) |
| Mất | Request lớn hơn; core phải biết `ai` cần ngữ cảnh gì cho từng việc |
| Ngoại lệ | Duy nhất: `ai` lấy khóa công khai từ JWKS của core để kiểm chữ ký token nội bộ. Dữ liệu công khai, có cache |
| Hệ quả | Java: dựng ngữ cảnh, lưu kết quả. Python: nhận đủ dữ liệu trong request |

### 3.5. Cổng MCP ở core

| Mục | Nội dung |
|---|---|
| Bối cảnh | Đề cương ghi MCP server ở FastAPI, nhưng `read_page`, `write_page`, token đọc/ghi và revision là dữ liệu và quyền của Java |
| Phương án | (A) Cổng MCP ở Java, gọi `ai` cho `search` và `ask`. (B) MCP ở Python như đề cương, cho Python gọi ngược một API nội bộ hẹp |
| Chọn | (A) |
| Được | Không có đường gọi ngược; chỉ core đối diện bên ngoài |
| Mất | Lệch đề cương ở vị trí cổng (logic `search`, `ask` vẫn ở Python) |
| Hệ quả | Java: package `com.kpa.core.mcp` (Sprint 1). Python: module `mcp` chỉ còn `search` và `ask` |

### 3.6. Khóa BYOK giải mã ở core, gửi kèm từng request

| Mục | Nội dung |
|---|---|
| Phương án | (A) Core giải mã và gửi kèm từng request. (B) Python tự hỏi core lấy khóa, có cache |
| Chọn | (A) |
| Được | Không có đường gọi ngược; khóa không nằm lại ở Python |
| Mất | Khóa đã giải mã đi trên mạng nội bộ ở mỗi request; cần quy tắc cứng: `ai` không log nội dung request, mạng giữa hai service không mở ra ngoài |
| Hệ quả | Python: khóa chỉ trong bộ nhớ của request (`coding-rules.md` mục 4.2). Nơi giữ khóa mã hóa còn mở |

### 3.7. RabbitMQ: core gửi `job.*`, worker Python gửi `event.*`

| Mục | Nội dung |
|---|---|
| Bối cảnh | Người làm hỏi vì sao cần RabbitMQ, muốn đi từ đơn giản trước |
| Phương án | (A) RabbitMQ từ đầu cho việc chạy lâu (parse, Whisper, wiki ingest, render). (B) Việc chạy lâu gọi REST rồi chạy nền trong tiến trình, thêm RabbitMQ ở Sprint 1 |
| Chọn | (A). Việc ngắn (chat, quiz) vẫn gọi REST |
| Được | Job không mất khi restart; có retry và dead-letter; không cần callback HTTP từ `ai` về core; khớp đề cương và task khung worker K1.4 |
| Mất | Thêm một hạ tầng phải dựng và học |
| Hệ quả | Worker nằm trong `services/ai`, cùng image, khác lệnh chạy. Trạng thái job do core giữ. Định dạng message còn mở |

### 3.8. Graph (F25) tính ở core

| Mục | Nội dung |
|---|---|
| Phương án | (A) Java tính từ bảng trang và wikilink, trả JSON cho web vẽ. (B) Python trích khái niệm bằng LLM rồi nối |
| Chọn | (A) |
| Lý do | Là phép tính trên dữ liệu có sẵn, không cần AI. Trích khái niệm tự động, nếu cần, là tính năng AI riêng sau này |

### 3.9. `AiEngineClient`

| Mục | Nội dung |
|---|---|
| Quyết định | Mọi chỗ core gọi `ai` đi qua một interface `AiEngineClient` |
| Lý do | Module nghiệp vụ không biết Python nằm đâu; sau này đổi cách gọi hay tách service thì module không phải sửa |
| Phương án khác | Chưa có ghi nhận |
| Hệ quả | Java: package `com.kpa.core.ai` (Sprint 1), đã gán trong `CODEOWNERS` |

### 3.10. Token nội bộ và JWT người dùng

| Mục | Nội dung |
|---|---|
| Quyết định | Core cấp token riêng cho mỗi lần gọi `ai`: RS256, `aud=kpa-internal`, sống 1 phút, mang `sub`, `workspace_id`, `roles`. `ai` kiểm bằng JWKS của core, không nhận JWT người dùng. JWT người dùng sống 15 phút |
| Nguồn | Lấy theo code đã có trong PR #5 (`TokenIssuer.java`, `application.yml`, `auth.py`), không đổi |
| Phương án khác | Chưa có ghi nhận |
| Hệ quả | `ai` lấy `workspace_id` từ token, không từ body; mọi truy vấn OpenSearch lọc theo đó |

### 3.11. Retry và dead-letter

Worker thử lại 3 lần rồi chuyển vào dead-letter queue. Số 3, timeout và giới hạn requeue là giá
trị mặc định ban đầu, chưa được nhóm thống nhất; chỉnh khi làm khung worker (K1.4).

### 3.12. Vùng AWS ap-southeast-1 (Singapore)

Người làm chọn khi góp ý sơ đồ triển khai; trước đó sơ đồ ghi "chốt ở Sprint 1". Lý do chọn vùng
này chưa có ghi nhận. Cấu hình mạng chi tiết và nơi giữ secrets vẫn chốt ở Sprint 1.

## 4. Chỗ khác với đề cương

| Chỗ | Đề cương | HLD | Lý do |
|---|---|---|---|
| MCP server | Nằm ở FastAPI | Cổng MCP ở `core`, gọi `ai` cho `search` và `ask` | Mục 3.5 |
| Dữ liệu của `ai` | Không ghi rõ | `ai` không đụng PostgreSQL; core đẩy ngữ cảnh vào, `ai` trả kết quả ra | Mục 3.3 và 3.4 |

Reviewer nên xác nhận hai điểm này trước, vì chúng đổi cách chia việc giữa người làm Java và người
làm Python.

## 5. Thay đổi phạm vi

Description gốc của SCRUM-296 yêu cầu sequence diagram cho 4–5 luồng chính (upload đến index, hỏi
đáp có citation, wiki ingest, quiz và FSRS, tạo slide) và tiêu chí "mỗi luồng chính có sequence
diagram". Bản nháp 0.1 đã vẽ đủ 5 sơ đồ. Người làm quyết định bỏ: HLD trả lời hệ thống gồm gì và
ranh giới ở đâu, còn từng bước gọi API là việc của LLD (S08, `docs/lld/`, mỗi luồng một file).
Description SCRUM-296 đã sửa: bỏ dòng output và dòng nghiệm thu về sequence diagram, ghi rằng phần
đó thuộc S08. HLD giữ ba sơ đồ: kiến trúc, ranh giới, triển khai.

## 6. Việc đã làm thêm ngoài HLD

| Việc | Ở đâu |
|---|---|
| Sửa chú thích `auth.py` và Javadoc `TokenIssuer` cho đúng chiều token nội bộ (core cấp, `ai` kiểm), không đổi logic | PR #5 |
| Gán `CODEOWNERS` cho `com.kpa.core.ai` và `com.kpa.core.mcp` | PR #5 |
| Sửa README của `services/ai`, `services/core` và work doc S01 cho khớp HLD | PR #5 |
| `coding-rules.md` v3: migration chỉ ở core, `ai` không gọi ngược core, khóa BYOK chỉ trong bộ nhớ của request | PR #6 |

Trong cùng đợt, review của Minh trên PR #5/#6 tìm ra các lỗi sau, đã sửa ở PR tương ứng: README
ghi "Node 20+" trong khi Vite và Oxlint cần `^20.19.0 || >=22.12.0`; `ruff` báo dòng quá dài (E501)
ở `config.py`, `errors.py`; hook `ai-lint` thoát mã 0 khi máy không có `ruff`, nên bỏ qua im lặng;
`services/ai` chưa có test nào nên `pytest` thoát mã 5.

## 7. Kiểm tra đã chạy

| Kiểm tra | Kết quả |
|---|---|
| `ruff check`, `ruff format --check`, `mypy`, `pytest` trên `services/ai` (Python 3.12 qua `uv`) | Qua, 2 test |
| Validator của bộ công cụ draw.io cho `architecture`, `boundary`, `deployment` | 0 lỗi ở bản cuối của cả ba; mỗi lần sửa đều xem lại ảnh PNG xuất ra |
| Đối chiếu số liệu token trong `hld.md` với `TokenIssuer.java`, `application.yml`, `auth.py` | Khớp |

## 8. Quá trình vẽ sơ đồ

Sơ đồ vẽ bằng draw.io (cài bản desktop qua winget để xuất PNG), sinh bằng script rồi chỉnh theo góp
ý. Repo chỉ giữ ảnh `.png` trong `docs/hld/`; file nguồn `.drawio` không đưa vào repo theo lựa chọn
của người làm. Muốn sửa thì vẽ lại.

| Sơ đồ | Đã đổi gì sau góp ý |
|---|---|
| `architecture` | Rút gọn chữ trong ô; tô màu đường nối theo loại; gộp 9 ô mỗi service còn 6; thử tô màu theo vai trò rồi trả về mỗi service một màu (`core` xanh dương, `ai` xanh lá); tách đường người dùng và đường MCP/bot; phóng to; vẽ lại theo lớp (giao diện, ALB, dịch vụ, dữ liệu và hàng đợi, dịch vụ ngoài); giữ đường chi tiết từ mỗi service tới đúng kho của nó; giảm màu nền xen kẽ; kho dữ liệu màu vàng, RabbitMQ có màu riêng; chỉ giữ ALB (bỏ CloudFront khỏi sơ đồ này); tiêu đề lớp chữ đen, đậm, cỡ 18; dịch vụ ngoài màu cam |
| `boundary` | Rút gọn chữ, chỉ giữ nhãn cần thiết trên mũi tên (`REST nội bộ`, `job / event`, `presigned URL`, `MCP`); đường `presigned URL` không còn cắt qua ô Redis |
| `deployment` | Vẽ lại bằng icon AWS chuẩn; ALB đưa vào public subnet của VPC; khung lồng đúng thứ bậc (AWS Cloud, Region, VPC, subnet, ECS); đường mảnh, màu theo loại, có chú giải; bỏ khung và chữ "Dịch vụ AWS ngoài VPC" nhưng giữ S3, Bedrock, SES; thêm CloudWatch, Secrets Manager; ghi region ap-southeast-1 |

## 9. Còn mở

Theo mục 8 và 9 của [`../hld.md`](../hld.md):

| Mục | Khi nào |
|---|---|
| Rà lại `modules/` của `services/ai` theo bảng ranh giới | Khi có module đầu tiên |
| `AiEngineClient`, cổng MCP, relay SSE ở core | Sprint 1 |
| Định dạng `job.*` và `event.*` | Cùng khung worker (K1.4) |
| Danh sách endpoint của `ai` | Cùng API contract (S04) |
| Nơi giữ khóa mã hóa BYOK | Sprint 1, cùng triển khai AWS |
| Sơ đồ dữ liệu chi tiết | `docs/db/` (S03) |

Ngoài ra: Jira ghi người review là Minh, Khoa, Tuấn, còn PR và file này mới ghi Minh.
