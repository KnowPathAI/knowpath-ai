# SCRUM-297 Thiết kế cơ sở dữ liệu KnowPath AI

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-297](https://bro73.atlassian.net/browse/SCRUM-297) |
| PR | [#24](https://github.com/KnowPathAI/knowpath-ai/pull/24) |
| Người làm docs | Dương Hồng Minh |
| Người review | Từ Phúc Nguyên theo mô tả Jira |
| Version hiện tại | 4 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-16 | Dương Hồng Minh | Thiết kế PostgreSQL, ERD, DBML, Flyway, seed và test tích hợp |
| 2 | 2026-12-16 | Dương Hồng Minh | Thêm sơ đồ tổng thể và sửa ràng buộc tên thư mục gốc sau khi tái hiện lỗi trên PostgreSQL |
| 3 | 2026-12-17 | Dương Hồng Minh | Theo review #24, cập nhật V1–V3, V6–V7, phân quyền, DBML, ERD và test |
| 4 | 2026-12-19 | Dương Hồng Minh | Bổ sung quy ước request_id cho audit ngoài HTTP theo góp ý sau duyệt. Giữ nguyên schema và test |

## Kết quả

- [Thiết kế và bảng quyền](../db/design.md) liệt kê 58 bảng, module ghi, bên đọc và bảy sơ đồ ER xuất từ Mermaid.
- [Ảnh ERD tổng thể](../db/knowpath-erd.png) và [DBML](../db/knowpath.dbml) dùng để xem toàn bộ khóa, cột và quan hệ trên dbdiagram.io.
- [Flyway V1–V7](../../services/core/src/main/resources/db/migration/) chạy khi core khởi động. [Seed](../db/seed.sql) dùng riêng cho local.
- [DatabaseMigrationIT](../../services/core/src/test/java/com/kpa/core/db/DatabaseMigrationIT.java) kiểm tra trên PostgreSQL 16 qua Testcontainers.

## Cách làm

Đọc tiêu chí SCRUM-297, mục 3.5 của đề cương SP27 và [HLD 0.3](../hld.md). Đối chiếu ranh giới lưu trữ, cấu hình datasource, Flyway, module hiện có và quy ước migration của core. Nhóm 40 tính năng theo vòng đời dữ liệu rồi kiểm tra các khóa ghép theo workspace, người học và revision. Chưa có file phân công module để đối chiếu mục 2.

## Quyết định và đánh đổi

| Chọn | Phương án khác | Lý do và đánh đổi | Hệ quả với Java, Python và web |
|---|---|---|---|
| Khóa ghép theo workspace | Chỉ tham chiếu UUID | PostgreSQL chặn liên kết chéo workspace. Khóa dài hơn | Java truy vấn theo cặp khóa, Python nhận phạm vi đã ký, web giữ ngữ cảnh workspace |
| Công khai theo trang | Cố định revision | Nội dung mới cần quét lại trước khi hiển thị | Core trả về PENDING khi cập nhật, AI quét lại, web hiển thị thời điểm cập nhật |
| Lưu khóa đối tượng và vị trí trích dẫn | Sao chép nội dung tìm kiếm vào PostgreSQL | Giảm dữ liệu lặp. Cần giữ định danh đoạn ổn định khi index lại | Java kiểm quyền, Python quản lý chỉ mục, web mở đúng trang hoặc mốc thời gian |
| Seed rời và tài khoản bị khóa | Nạp mẫu cùng Flyway | Tránh tạo quyền Admin đăng nhập được khi triển khai. Local cần chạy thêm một lệnh | Java chỉ tự tạo schema, Python không chạy job mẫu, web cần tài khoản phát triển riêng để đăng nhập |

## Chỗ khác đề cương hoặc Jira

Đề cương mô tả MCP ở tầng AI. Theo HLD, core giữ token và quyền, AI xử lý tìm kiếm và hỏi đáp. Jira gom đầu ra ở `docs/db/`. Theo quy tắc coding mục 3.9, thư mục này liên kết đến migration thực thi duy nhất ở core.

## Phạm vi đã đổi

Giữ các đầu ra Jira. Bổ sung DBML để chỉnh sửa trên dbdiagram.io và kiểm thử tự động cho các tiêu chí nghiệm thu. Chưa thay đổi mô tả Jira.

## Kiểm tra sau review

Đối chiếu [yêu cầu sửa](https://github.com/KnowPathAI/knowpath-ai/pull/24#pullrequestreview-6388152946). V5 giữ nguyên theo phân công SCRUM-306. Bổ sung wiki_guidelines theo phương án sơ bộ của workspace. Các quy tắc chuyển chủ, xử lý lời mời, kiểm tra hash, quét lại khi công khai và quản lý khóa được ghi ở [thiết kế](../db/design.md).

- JDK 21, `./mvnw spotless:apply clean verify` đạt 1 unit test và 11 test tích hợp, không bỏ qua. Kiểm tra thêm OWNER, mời lại sau thu hồi, slug sau lưu trữ, phiên bản mới nhất, trùng nội dung và cách ly nguồn theo lô.
- Nạp riêng SQL từ DBML và bảy migration vào hai schema PostgreSQL 16. Đối chiếu 58 bảng, 366 cột với kiểu và nullability trùng nhau, mỗi schema có 107 khóa ngoại. Seed hai lần trên Flyway vẫn giữ ba nguồn. Kiểm tra mỗi bảng có đúng một dòng phân quyền. Xuất lại 8 ảnh PNG từ Mermaid.

## Kiểm tra bản trước review

Codex hỗ trợ soạn schema, migration, test và tài liệu. Việc kiểm chứng gồm chạy PostgreSQL thực, đối chiếu SQL xuất từ DBML với Flyway và kiểm tra các trường hợp vi phạm ràng buộc.

| Kiểm tra | Kết quả |
|---|---|
| `./mvnw clean verify` ở core, Java 21 | BUILD SUCCESS, 1 unit test và 6 test tích hợp đạt, 0 bỏ qua. Spotless đạt |
| Khởi động core qua Spring Boot Test với PostgreSQL 16.15 trống | Flyway chạy đủ V1–V7, validate đạt, chưa có dữ liệu mẫu |
| `dbml2sql docs/db/knowpath.dbml --postgres` | SQL xuất từ DBML và migration nạp được vào hai database rỗng. Khớp 53 bảng, 339 cột và 98 khóa ngoại. Đối chiếu kiểu, giá trị mặc định, nullability, PK, CHECK, cột tham chiếu và chỉ mục. SQL xuất dùng FK có thể trì hoãn và unique index, triển khai dùng DDL Flyway |
| Chạy seed hai lần ở mỗi database | 1 Admin, 1 workspace, 3 nguồn. Không nhân đôi |
| Ràng buộc | Từ chối tag khác workspace và bằng chứng khác người học. Rollback giữ lịch sử và từ chối version tương lai |
| Thư mục | Trước khi sửa, hai thư mục gốc trùng tên được chấp nhận vì `parent_id` là NULL. Hai schema đã sửa đều từ chối tên trùng ở cấp gốc và cùng thư mục cha. Test tích hợp xác nhận được phép trùng tên khi khác cấp hoặc khác workspace |
| Sơ đồ và quyền | Mermaid xuất đủ 7 PNG. Mỗi bảng xuất hiện đúng một lần trong bảng quyền, khớp module ghi ở migration |

## PR

[PR #24](https://github.com/KnowPathAI/knowpath-ai/pull/24) vào `dev` gồm thiết kế, bảy migration, seed local và test tích hợp. Thay đổi cấu hình Maven giúp Spring Boot tự chạy Flyway và Failsafe chạy lớp `*IT` trong `verify`.

## Còn mở

Đối chiếu mục 2 của `KnowPathAI_PhanCong_Module.docx` khi có file. Chốt mô hình bằng chứng và Feynman với [SCRUM-306](https://bro73.atlassian.net/browse/SCRUM-306), payload job cùng K1.4 và kế hoạch cấp khóa trên AWS ở Sprint 1. Các quy tắc cần thực thi tại service được ghi trong [thiết kế](../db/design.md#cần-chốt).
