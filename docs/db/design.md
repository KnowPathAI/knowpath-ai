# Thiết kế PostgreSQL của KnowPath AI

[Sơ đồ tổng thể](knowpath-erd.png) · [DBML cho dbdiagram.io](knowpath.dbml) · [Migration Flyway](../../services/core/src/main/resources/db/migration/) · [Dữ liệu mẫu](seed.sql) · [HLD mục 4](../hld.md#4-nguồn-sự-thật-của-dữ-liệu)

Mở [ảnh ERD đầy đủ](knowpath-erd.png) để xem quan hệ giữa 58 bảng. Để tra từng cột và khóa, tạo sơ đồ mới trên [dbdiagram.io](https://dbdiagram.io/), chọn DBML và dán toàn bộ nội dung `knowpath.dbml`.

<details>
<summary>Xem sơ đồ tổng thể</summary>

![Quan hệ giữa 58 bảng PostgreSQL của KnowPath AI](knowpath-erd.png)

</details>

## Sơ đồ và migration

Bảy sơ đồ ER xuất từ Mermaid tập trung vào quan hệ nghiệp vụ. Ngoài nhóm tài khoản và quản trị, các đường nối chung tới `users` và `workspaces` được ẩn bớt cho dễ đọc. DBML có đầy đủ 107 khóa ngoại. Flyway ở core là nguồn chính thức khi triển khai.

| Sơ đồ ER | SQL | Số bảng | Phạm vi |
|---|---|---:|---|
| [Tài khoản và workspace](identity-and-workspaces.png) | [V1](../../services/core/src/main/resources/db/migration/V1__identity_and_workspaces.sql) | 10 | Đăng nhập, phiên, quyền và token MCP |
| [Nguồn, thư mục và job](sources-and-jobs.png) | [V2](../../services/core/src/main/resources/db/migration/V2__sources_and_jobs.sql) | 7 | Nguồn và quá trình xử lý |
| [Hội thoại, trích dẫn và wiki](chat-and-wiki.png) | [V3](../../services/core/src/main/resources/db/migration/V3__chat_and_wiki.sql) | 12 | Tra cứu nguồn gốc câu trả lời và phiên bản trang |
| [Quiz, flashcard và FSRS](quizzes-and-flashcards.png) | [V4](../../services/core/src/main/resources/db/migration/V4__quizzes_and_flashcards.sql) | 8 | Câu hỏi, bài làm và lịch ôn riêng từng người |
| [Lộ trình và learner memory](learning-and-memory.png) | [V5](../../services/core/src/main/resources/db/migration/V5__learning_and_memory.sql) | 7 | Bằng chứng, mức thành thạo và lộ trình |
| [Chia sẻ, kiểm duyệt và nội dung tạo sinh](publication-and-generation.png) | [V6](../../services/core/src/main/resources/db/migration/V6__publication_and_generation.sql) | 7 | Phiên bản công khai, slide và video |
| [Thông báo, provider và quản trị](notifications-and-admin.png) | [V7](../../services/core/src/main/resources/db/migration/V7__notifications_and_admin.sql) | 7 | Kênh nhận tin, khóa mã hóa, hạn mức và audit |

## Quyền đọc và ghi

**Chỉ `services/core` kết nối PostgreSQL.** Mỗi dòng chỉ định một module core được ghi toàn bộ bảng liệt kê trong dòng đó. Cột cuối nêu bên tiêu thụ chỉ đọc thông qua service sở hữu. Các module cần thay đổi dữ liệu gọi service đó. Core kiểm tra người dùng, vai trò, workspace và phạm vi token trước khi trả dữ liệu. Đây là quy ước ranh giới module trong một ứng dụng Java dùng chung datasource.

| Bảng | Service và module ghi | Bên chỉ đọc qua service |
|---|---|---|
| `system_roles`, `users`, `learner_preferences` | core / auth | workspace, learning, notification, admin theo trường được phép |
| `email_challenges`, `user_sessions` | core / auth | Chỉ auth thấy digest |
| `workspace_roles`, `workspaces`, `workspace_members`, `workspace_invitations` | core / workspace | Module nghiệp vụ nhận kết quả kiểm quyền, notification nhận thông tin lời mời |
| `mcp_tokens` | core / mcp | workspace xem tên định danh, scope và trạng thái thu hồi |
| `folders`, `tags` | core / workspace | source, wiki, chat |
| `sources`, `source_tags`, `suggested_questions` | core / source | chat, wiki, learning, job |
| `jobs`, `job_sources` | core / job | source, wiki, learning, generation, notification, admin |
| `chat_threads`, `chat_messages`, `message_sources`, `citations`, `answer_reports` | core / chat | wiki nhận câu trả lời được chọn, OWNER và ADMIN của workspace xử lý báo cáo |
| `page_kinds`, `wiki_pages`, `wiki_revisions`, `wiki_links`, `wiki_citations`, `wiki_tags`, `wiki_lint_findings` | core / wiki | workspace, learning, generation, mcp, admin |
| `quizzes`, `quiz_questions`, `quiz_attempts`, `quiz_answers` | core / learning | mcp và người làm bài qua API đã lọc đáp án |
| `flashcard_decks`, `flashcards`, `card_schedules`, `card_reviews` | core / learning | notification nhận lịch đến hạn |
| `feynman_sessions`, `page_mastery`, `study_paths`, `study_steps` | core / learning | wiki nhận chỉ số cho lớp phủ đồ thị của người học |
| `learning_events`, `learner_facts`, `learner_profiles` | core / learning | Chủ hồ sơ qua API learning |
| `wiki_publications`, `publication_pages` | core / workspace | admin, wiki và khách theo quyền xem bản công khai |
| `moderation_events`, `wiki_guidelines` | core / workspace | wiki đọc hướng dẫn đang bật, admin xử lý báo cáo bên ngoài |
| `slide_decks`, `slide_references`, `generated_files` | core / generation | Chủ workspace hoặc thành viên có quyền qua API |
| `notification_channels`, `notifications` | core / notification | Người nhận qua API |
| `providers`, `provider_models`, `usage_quotas` | core / admin | Các module dùng AI nhận cấu hình hiệu lực và hạn mức |
| `provider_credentials` | core / admin | Chỉ bộ gọi AI đồng bộ nhận khóa tạm thời sau giải mã |
| `audit_events` | core / admin | Quản trị viên qua API |

Web và MCP đi qua core. AI chỉ nhận ngữ cảnh cho từng request hoặc job. AI quản lý chunk, embedding và chỉ mục trong OpenSearch. File gốc do core quản lý trong S3/MinIO. AI ghi bản parse, slide và video ở đó. PostgreSQL giữ khóa đối tượng và vị trí trích dẫn. Trace, độ trễ và chi phí LLM thuộc Langfuse.

## Quy tắc theo luồng

- **Đăng nhập và phân quyền.** Chuẩn hóa email về chữ thường, lưu hash mật khẩu, digest của OTP và token. Tách LEARNER và PLATFORM_ADMIN khỏi OWNER, ADMIN, EDITOR và VIEWER trong workspace. Chỉ mục giới hạn tối đa một OWNER. Service tạo workspace cùng membership OWNER trong một giao dịch. Khi chuyển chủ, khóa workspace, hạ quyền chủ cũ, nâng quyền chủ mới và cập nhật `owner_id` trước khi commit. Cấm mời vào vai trò OWNER. Kiểm tra membership trước khi mời. Từ chối lời mời còn hạn, thu hồi lời mời hết hạn và tạo lại trong cùng giao dịch. Token MCP chỉ hiện đầy đủ khi cấp, danh sách dùng tên, tiền tố 8–12 ký tự và lần dùng cuối. Trước mỗi thao tác MCP, core kiểm tra cả quyền hiện tại của chủ token lẫn scope và thời điểm thu hồi. Không trả digest cho client.
- **Phạm vi dữ liệu.** Truy vấn bảng có `workspace_id` luôn lọc theo workspace đã được cấp quyền. Khóa ngoại ghép chặn việc gắn tag, citation, liên kết hoặc bài làm sang workspace khác. Với dữ liệu cá nhân còn phải kiểm tra người học. Khóa ngoại không kiểm tra quyền truy cập. Khi thu hồi membership, giữ được lịch sử do các bảng tham chiếu tài khoản.
- **Thư mục.** Tên thư mục duy nhất trong cùng thư mục cha, kể cả ở cấp gốc của một workspace. Hai thư mục ở hai nhánh hoặc hai workspace khác nhau có thể trùng tên. Chỉ mục duy nhất quy đổi `parent_id` rỗng thành chuỗi rỗng để kiểm tra cả cấp gốc.
- **Nguồn và job.** Nguồn chuyển từ PENDING sang PARSING, sau đó INDEXED hoặc FAILED. Một job giữ lần chạy hiện tại. Khi nhận kết quả, core khóa bản ghi hoặc cập nhật có điều kiện theo `workspace_id, id, attempt` và trạng thái đang hoạt động. Chỉ ghi kết quả nghiệp vụ khi cập nhật đúng một hàng, trong cùng transaction. Bỏ qua event trùng và lượt cũ. Worker tự retry cùng lượt. Khi người dùng thử lại sau FAILED, tăng `attempt`, xóa lỗi và thời điểm hoàn tất. Không đưa BYOK vào job.
- **Chat.** Một tin nhắn có thể giới hạn theo thư mục hoặc danh sách nguồn. Để trống cả hai nghĩa là toàn workspace. Chỉ lưu câu trả lời đã hoàn thành. Citation trỏ tới nguồn, chunk, đoạn trích và trang hoặc mốc thời gian. Dùng `archived_at` để ẩn nguồn khỏi tìm kiếm mới trong khi vẫn giữ lịch sử tham chiếu.
- **Wiki.** Khóa trang trước khi cấp version tiếp theo. Nối thêm revision và các liên kết trong cùng transaction. Lấy version cao nhất của từng trang để dựng graph hiện tại. Rollback tạo bản mới trỏ tới version cũ cùng trang. Slug duy nhất theo workspace khi chưa lưu trữ. View `wiki_pages_current` trả revision mới nhất của trang đang hoạt động. Lưu trữ trang giữ nguyên markdown nguồn, bỏ cạnh khỏi đồ thị và báo MISSING_PAGE. Báo cáo câu trả lời chuyển OPEN sang RESOLVED với người xử lý và thời điểm.
- **Công khai.** `publication_pages` tham chiếu trang. Dùng view trên để lấy nội dung và thời điểm cập nhật. Chỉ hiển thị bản PUBLIC, lọc đích liên kết và ẩn nguồn mặc định. Khi ghi revision mới, chuyển các bản công khai liên quan về PENDING trong cùng giao dịch. Chỉ nhận SCAN_PASS hoặc FLAG cho lần quét đúng revision hiện tại. FLAG đưa về FLAGGED để sửa và quét lại. REPORT ghi nhận phản ánh. HIDE cần người thực hiện. ADMIN và OWNER gỡ bản hoặc sửa hướng dẫn markdown của workspace. PLATFORM_ADMIN xử lý báo cáo từ ngoài. Quy tắc đang bật đi vào ngữ cảnh cập nhật wiki.
- **Nhập nguồn.** SHA-256 trên nội dung file hoặc URL đã chuẩn hóa, lưu 32 byte. Tìm theo workspace và hash, trả bản cũ để người dùng chọn mở hay tạo thêm. Core kiểm tra giới hạn theo định dạng bằng cấu hình (mốc HLD hiện tại 50 MB), DB chỉ kiểm tra dung lượng dương khi có. Từ chối xóa thư mục còn nguồn. INGEST dùng `source_id`. Job WIKI_UPDATE gom nguồn qua `job_sources` trong cửa sổ cấu hình 30 giây. Khóa job PENDING khi thêm nguồn và tạo lô mới nếu lô cũ đã chạy.
- **Lỗi và nhật ký.** `run_after` là thời điểm sớm nhất được chạy, `started_at` ghi lúc bắt đầu. Mã lỗi đề xuất cho client gồm FILE_ENCRYPTED, UNSUPPORTED_FORMAT, PARSE_FAILED, INDEX_FAILED, TIMEOUT và PROVIDER_UNAVAILABLE. Chỉ Admin Portal đọc `failure_detail`. Cấm đưa credential và nội dung nhạy cảm vào params, lỗi và audit. Thông báo gồm lời mời, job thành công hoặc lỗi, nhắc ôn, kiểm duyệt và hạn mức. Job nền tính hạn mức theo requested_by.
- **Học tập.** Câu hỏi và thẻ gắn với revision cụ thể. Điểm quiz và ngưỡng thành thạo tính trên thang 0–100. Lịch FSRS thuộc từng cặp người học và thẻ, rating từ 1 đến 4. Mỗi fact cần sự kiện bằng chứng cùng người và workspace. Khi sửa hoặc xóa fact, learning tính lại hồ sơ. Xóa dữ liệu theo thứ tự phụ thuộc để tránh bỏ sót bằng chứng.
- **Truy vết audit.** Core luôn ghi `audit_events.request_id`. Với HTTP, dùng `X-Request-Id` của request, sinh UUID nếu chưa có. Khi xử lý job nền, dùng `job:<workspace_id>:<job_id>:<attempt>` từ bản ghi jobs, kể cả khi nhận kết quả qua RabbitMQ. Mọi sự kiện trong cùng lượt dùng chung mã này. Tác vụ định kỳ không có job dùng `run:<uuid>` với một UUID mới cho mỗi lần chạy. Không dùng token hoặc nội dung nghiệp vụ làm mã truy vết.
- **Provider.** Thứ tự fallback theo `purpose, priority`, số nhỏ trước. `encrypted_key` chứa gói dữ liệu đã mã hóa, core đọc `KPA_CREDENTIAL_KEY` từ biến môi trường (32 byte mã hóa Base64, AES-GCM). Tạo bằng `openssl rand -base64 32` trong môi trường quản lý bí mật. Dùng `key_version` để xác định phiên bản khi xoay khóa. Chỉ giải mã khi gọi đồng bộ. Không ghi khóa vào log, sự kiện hoặc dữ liệu mẫu.

DBML mô tả cấu trúc bảng, cột và khóa ngoại. Dùng Flyway để tạo ba chỉ mục duy nhất có điều kiện (OWNER, lời mời đang chờ, slug hoạt động), dữ liệu tra cứu và view. Nếu đã chạy bản nháp trước review, kiểm thử lại bằng database phát triển mới để tránh sai checksum.

## Chạy và kiểm tra

Từ gốc repo, dùng JDK 21 và Docker. Lệnh đầu chạy test tích hợp trong PostgreSQL 16 tạm thời, độc lập với database cá nhân.

```sh
(cd services/core && ./mvnw verify)
```

Để xem dữ liệu mẫu trên môi trường phát triển, cấu hình `DB_URL` dạng JDBC, `DB_USERNAME` và `DB_PASSWORD` theo [README core](../../services/core/README.md). Khởi động core để Flyway áp dụng các migration còn thiếu. Mở terminal thứ hai tại gốc repo, đặt `PGDATABASE`, `PGHOST`, `PGPORT` và `PGUSER` trỏ tới cùng database local.

```sh
(cd services/core && ./mvnw spring-boot:run)
```

```sh
psql -X -v ON_ERROR_STOP=1 -1 -f docs/db/seed.sql
psql -X -c "SELECT title, status FROM sources WHERE workspace_id = '00000000-0000-4000-8000-000000000002';"
```

Seed chạy thủ công, có thể chạy lại. Có một Admin bị khóa đăng nhập, một workspace và ba nguồn web PENDING. Không tạo job thật. Khi đổi schema sau merge, thêm migration mới rồi cập nhật DBML, sơ đồ và bảng quyền.

## Cần chốt

- Kiểm tra lại danh sách thực thể trong mục 2 của tài liệu phân công khi có file.
- Đối chiếu số lượng bằng chứng cho mỗi fact, cách tổng hợp hồ sơ và rubric Feynman với SCRUM-306. Bản này dùng một sự kiện chính cho mỗi fact và một hồ sơ theo từng workspace.
- Chốt payload job với K1.4 và kế hoạch cấp khóa BYOK trên AWS. Các luật kiểm quyền, chuyển trạng thái, thêm revision và phân phối thông báo cần được kiểm tra tiếp khi triển khai service.
