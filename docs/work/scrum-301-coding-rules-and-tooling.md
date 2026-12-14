# SCRUM-301: Quy tắc coding, linter, formatter

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S07: rules] https://bro73.atlassian.net/browse/SCRUM-301 |
| PR | https://github.com/KnowPathAI/knowpath-ai/pull/6 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh, Hải Đăng |
| Version hiện tại | 3 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-11 | Từ Phúc Nguyên | Bản đầu |
| 2 | 2026-12-14 | Từ Phúc Nguyên | Ghi lại phần làm thêm sau review; sửa phần ghi sai về Python; khớp HLD |
| 3 | 2026-12-14 | Từ Phúc Nguyên | Thêm cách làm, các quyết định và đánh đổi; thêm `working-rules.md` |

Task viết quy tắc coding cho ba codebase và dựng công cụ kiểm tra tự động: formatter, linter,
pre-commit hook. Nội dung quy tắc nằm ở [`../coding-rules.md`](../coding-rules.md); quy tắc làm
việc (work doc, PR, ngôn ngữ tài liệu) tách sang [`../working-rules.md`](../working-rules.md). File
này ghi cách làm và lý do của các lựa chọn.

## 1. Cách làm

Claude Code hỗ trợ: đề xuất công cụ, soạn câu hỏi phỏng vấn kèm đề xuất theo best practice, cấu
hình công cụ và format lại code, viết bản nháp `coding-rules.md`. Người làm chốt từng quy tắc.

| # | Ngày | Bước |
|---|---|---|
| 1 | 2026-12-11 | Dựng công cụ: Spotless cho core, Prettier cho web, `ruff format` và pytest cho ai, lefthook cho pre-commit; format lại code hiện có; viết bản đầu `coding-rules.md` và mở PR #6 (base là nhánh PR #5) |
| 2 | 2026-12-11 | Người làm yêu cầu đối chiếu với best practice, phỏng vấn (grilling) ba vòng, 16 câu: ranh giới module, mã lỗi, test, logging, cấu hình, commit message, merge, migration, thiết kế API, quản lý thư viện, form web, inject, phân quyền, người review phần chung |
| 3 | 2026-12-11 | Áp các quyết định vào code và doc (`coding-rules.md` v2); comment cho Hải Đăng ở S06 về CI hai tầng |
| 4 | 2026-12-12 | Sửa theo review của Minh trên PR #6 (mục 3) |
| 5 | 2026-12-14 | Chỉnh `coding-rules.md` v3 cho khớp HLD (S02): `ai` không đụng PostgreSQL, không gọi ngược core |

## 2. Quyết định và đánh đổi

### 2.1. Công cụ

| Tầng | Chọn | Phương án khác | Vì sao |
|---|---|---|---|
| Java format | Spotless + palantir-java-format | Checkstyle | Spotless tự sửa được (`spotless:apply`), Checkstyle chỉ báo lỗi. Palantir dùng 4 space và dòng 120 ký tự, khớp code hiện có nên diff reformat nhỏ |
| TS lint | Giữ oxlint | ESLint (Jira ghi "ESLint và Prettier"); Biome | Đã có từ S01, nhanh hơn ESLint |
| TS format | Prettier (không semicolon, nháy đơn, rộng 120) | Biome | Khớp style code hiện có |
| Python | ruff (lint + format), mypy strict, pytest | | Đã khai báo trong `pyproject.toml` từ S01 |
| Pre-commit | lefthook | Framework `pre-commit` | Một binary cài qua npm, chạy cho cả ba ngôn ngữ; `pre-commit` bắt mọi người cài Python |

Spotless và oxlint + Prettier chọn theo đề xuất ban đầu, chưa có yêu cầu đổi.

### 2.2. Quy tắc chốt qua phỏng vấn

| Chủ đề | Phương án đề xuất | Chốt | Lý do và đánh đổi |
|---|---|---|---|
| Ranh giới module | Kiểm bằng máy (ArchUnit hoặc Spring Modulith) trong `./mvnw verify` | Chỉ ghi rule, reviewer kiểm tra | Người làm muốn giao hàng nhanh. Đổi lại vi phạm chỉ bắt được khi review |
| Mã lỗi Java | Một enum trung tâm đến khoảng 30 mã rồi mới tách | Interface `ErrorCode`, `CommonErrorCode` cho mã chung, mỗi module một enum | Người làm muốn chống conflict khi nhiều người sửa cùng file. Lúc đó mới có 6 mã nên đổi gần như không tốn gì |
| Mã lỗi ở `ai` | | `ai` trả `code` như core, cùng bảng mã `snake_case` | FE xử lý lỗi theo `code` giống nhau cho hai backend |
| Coverage | Chặn PR dưới 70% từ Sprint 2 | Mục tiêu 70% cho code mới, chỉ báo cáo, không chặn | Không làm chậm merge |
| Test tích hợp | Testcontainers PostgreSQL, cấm H2 | Giữ, kèm: chỉ viết cho truy vấn tự viết, migration, luồng phân quyền; đặt tên `*IT`; dùng chung một container; chạy song song | Người làm lo test tích hợp làm CI chậm. Logic còn lại dùng test đơn vị |
| CI | Test tích hợp chạy mọi PR | CI hai tầng: PR vào `dev` chỉ test đơn vị; PR vào `main` và lần chạy hằng đêm trên `dev` mới chạy test tích hợp | Người làm thấy chờ CI lâu ở `dev` là quá gắt; `main` là đợt chốt cho tester. Hằng đêm để lỗi tích hợp không dồn đến lúc chốt |
| Request id | Log JSON, truyền `X-Request-Id` | Chỉ truyền `X-Request-Id` và in vào log, chưa cần log JSON. Mới là rule, chưa có code | Code là một filter nhỏ trong `common/` mỗi bên, làm ở PR riêng sau |
| Cấu hình | Fail-fast khi thiếu biến bắt buộc | `KPA_ENV=prod` thiếu `DB_PASSWORD`, `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY` thì không khởi động. Mới là rule, chưa có code | Tránh chạy môi trường thật bằng mật khẩu dev |
| Commit message | Hook `commit-msg` | Thêm `scripts/check-commit-msg.mjs` qua lefthook | Đã có lần commit sai định dạng |
| Merge | Squash | Squash merge, tiêu đề PR là commit message | Mỗi PR thành một commit |
| Migration | | Không sửa migration đã merge, tên `V<số>__<mô_tả>.sql`, mỗi migration một việc, chỉ module sở hữu bảng được ghi. Phần Python chờ HLD, sau đó HLD chốt `ai` không có migration | |
| Thiết kế API | | `/api/v1/<tài-nguyên-số-nhiều-kebab-case>`, danh sách luôn phân trang bằng `PageResponse`, không động từ trong URL | |
| Quản lý thư viện | Dependabot (cảnh báo và PR cập nhật bảo mật) | Không dùng | Người làm thấy chưa cần với quy mô đồ án |
| Form web | | `react-hook-form` + `zod`, dữ liệu server giữ ở TanStack Query | |
| Java inject, null | | Chỉ constructor injection, trả `Optional` thay vì `null` | |
| Phân quyền | | Mặc định mọi endpoint phải đăng nhập; kiểm quyền theo workspace ở tầng service | |
| Review phần chung | | Nguyên là owner của `common/` (core, ai) và `coding-rules.md` trong `CODEOWNERS` | Sửa phần ảnh hưởng mọi module luôn qua một người |

Quy tắc kích thước PR (dưới 400 dòng) có từ bản đầu, không có phương án khác được đem ra so.

## 3. Việc đã làm thêm ngoài yêu cầu

- `.gitattributes` ép LF: máy Windows bật `autocrlf` làm mọi diff đầy nhiễu CRLF.
- `apps/web/tsconfig.app.json` ghi rõ `"strict": true` cho khớp doc.
- Sửa theo review của Minh: `ruff` báo dòng quá dài (E501) ở `config.py`, `errors.py`; hook
  `ai-lint` trước đó thoát mã 0 khi máy không có `ruff` nên che mất lỗi, nay tìm `ruff` trên
  `PATH`, rồi `services/ai/.venv`, rồi `python -m ruff`, không thấy thì chặn commit kèm hướng dẫn
  cài; thêm `services/ai/tests/test_errors.py` vì `pytest` chưa có test nào (thoát mã 5).
- Chỉnh `docs/coding-rules.md` (v3) cho khớp HLD: `ai` không đụng PostgreSQL, không gọi ngược core,
  migration chỉ có ở core, khóa BYOK chỉ giữ trong bộ nhớ của request.

## 4. Kiểm tra đã chạy

| Tầng | Lệnh | Kết quả |
|---|---|---|
| `services/ai` | `ruff check`, `ruff format --check`, `mypy app tests`, `pytest` (Python 3.12 qua `uv`) | Qua, 2 test |
| `services/core` | `./mvnw -q verify` | Qua |
| `apps/web` | `npm test`, `tsc -b` | Qua |
| Hook `commit-msg` | Thử với 3 mẫu message đúng và sai | Kết quả đúng |

## 5. Còn mở

- Ví dụ theo module bổ sung khi module đầu tiên có code (Sprint 1).
- Các việc còn lại của quy tắc (filter `X-Request-Id`, fail-fast `KPA_ENV`, CI hai tầng, bảng mã lỗi) nằm ở mục 7 của [`../coding-rules.md`](../coding-rules.md).
- Tiêu chí "cả nhóm đã đọc và đồng ý" của Jira: cần mọi người xác nhận trên task.
- `docs/coding-rules.md` còn nhắc luật commit/branch; sau này có thể tách sang `git-conventions.md`.
