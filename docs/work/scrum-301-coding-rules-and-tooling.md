# SCRUM-301: Quy tắc coding, linter, formatter

| Thông tin        | Nội dung                                                      |
| ---------------- | ------------------------------------------------------------- |
| Task             | [KPA S07: rules] https://bro73.atlassian.net/browse/SCRUM-301 |
| PR               | https://github.com/KnowPathAI/knowpath-ai/pull/6              |
| Người làm docs   | Từ Phúc Nguyên                                                |
| Người review     | Dương Hồng Minh, Hải Đăng                                     |
| Version hiện tại | 4                                                             |

| Version | Ngày       | Người làm docs | Thay đổi                                                               |
| ------- | ---------- | -------------- | ---------------------------------------------------------------------- |
| 1       | 2026-12-11 | Từ Phúc Nguyên | Bản đầu                                                                |
| 2       | 2026-12-14 | Từ Phúc Nguyên | Ghi lại phần làm thêm sau review; sửa phần ghi sai về Python; khớp HLD |
| 3       | 2026-12-14 | Từ Phúc Nguyên | Thêm cách làm, các quyết định và đánh đổi; thêm `working-rules.md`     |
| 4       | 2026-12-14 | Từ Phúc Nguyên | Sắp lại theo khuôn work doc cho task công cụ; thêm `work-doc-guide.md` |

## 1. Mục tiêu

Có một bộ quy tắc coding chung cho ba codebase và công cụ tự kiểm tra (formatter, linter,
pre-commit hook) trước khi Sprint 1 bắt đầu, để S06 (CI) và S09 (AI agent) có quy ước để dựa vào.

## 2. Thay đổi

| Phần                                                                                                                 | Thay đổi                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`../rules/coding-rules.md`](../rules/coding-rules.md)                                                               | Quy tắc coding: công cụ từng tầng, quy ước chung, Spring layering, FastAPI, TypeScript, định dạng lỗi, logging, cấu hình, migration, test                          |
| [`../rules/working-rules.md`](../rules/working-rules.md), [`../rules/work-doc-guide.md`](../rules/work-doc-guide.md) | Quy tắc làm việc (work doc, PR, ngôn ngữ tài liệu, sơ đồ) và hướng dẫn viết work doc                                                                               |
| `services/core`                                                                                                      | Spotless + palantir-java-format, kiểm ở `verify`; format lại code hiện có. `ErrorCode` thành interface, `CommonErrorCode` cho mã chung, mỗi module một enum        |
| `services/ai`                                                                                                        | `ruff format`, pytest trong `pyproject.toml`; lỗi `problem+json` có trường `code`; thêm `tests/test_errors.py`; sửa dòng quá dài (E501) ở `config.py`, `errors.py` |
| `apps/web`                                                                                                           | Prettier (`format`, `format:check`), format lại code hiện có; `tsconfig.app.json` ghi rõ `"strict": true`                                                          |
| Gốc repo                                                                                                             | `lefthook.yml` (pre-commit theo tầng, `commit-msg`), `scripts/check-commit-msg.mjs`, `package.json` chỉ cho lefthook, `.gitattributes` ép LF                       |
| `.github/CODEOWNERS`                                                                                                 | Nguyên là owner của `common/` (core, ai) và `docs/rules/coding-rules.md`                                                                                           |

Cách làm: dựng công cụ và viết bản đầu `coding-rules.md`; rà từng quy tắc với best practice của
từng tầng (bảng ở mục 3); áp quyết định vào code và doc; sửa theo review của Minh; chỉnh cho khớp
HLD (S02): `ai` không đụng PostgreSQL, không gọi ngược core, khóa BYOK chỉ trong bộ nhớ của request.

AI hỗ trợ: Claude Code cấu hình công cụ, format lại code và soạn bản nháp các file docs; người làm
chọn từng quy tắc và kiểm tra bằng các lệnh ở mục 4.

## 3. Quyết định và đánh đổi

| Quyết định                                                                                                                                               | Phương án khác                                           | Lý do chọn                                                                                                                  | Đánh đổi                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Spotless + palantir-java-format cho Java                                                                                                                 | Checkstyle                                               | Spotless tự sửa được (`spotless:apply`), Checkstyle chỉ báo lỗi. Palantir dùng 4 space và dòng 120 ký tự, khớp code hiện có | Diff reformat một lần khi bật                            |
| Giữ oxlint cho TS lint                                                                                                                                   | ESLint (mô tả Jira ghi "ESLint và Prettier"); Biome      | Đã có từ S01, nhanh hơn ESLint                                                                                              | Ít rule và plugin hơn ESLint                             |
| Prettier cho TS format (không semicolon, nháy đơn, rộng 120)                                                                                             | Biome                                                    | Khớp style code hiện có                                                                                                     | Hai công cụ riêng cho lint và format                     |
| ruff (lint + format), mypy strict, pytest cho Python                                                                                                     |                                                          | Đã khai báo trong `pyproject.toml` từ S01                                                                                   |                                                          |
| lefthook cho pre-commit                                                                                                                                  | Framework `pre-commit`                                   | Một binary cài qua npm, chạy cho cả ba ngôn ngữ; `pre-commit` bắt mọi người cài Python                                      | Phải chạy `npm install` ở gốc repo một lần               |
| Ranh giới module chỉ ghi thành rule, reviewer kiểm                                                                                                       | ArchUnit hoặc Spring Modulith chạy trong `./mvnw verify` | Ưu tiên giao hàng nhanh, không thêm test kiến trúc                                                                          | Vi phạm chỉ bắt được khi review                          |
| `ErrorCode` là interface, mỗi module một enum                                                                                                            | Một enum trung tâm đến khoảng 30 mã rồi mới tách         | Mỗi người sửa file enum của module mình nên không conflict; lúc đổi mới có 6 mã                                             | Nhiều file enum hơn                                      |
| `ai` trả `code` cùng bảng mã `snake_case` với core                                                                                                       | `ai` chỉ trả `status`, `detail`                          | FE xử lý lỗi theo `code` giống nhau cho hai backend                                                                         | Bảng mã dùng chung phải giữ ở `docs/api/` (S04)          |
| Coverage code mới từ 70%, chỉ báo cáo                                                                                                                    | Chặn PR dưới 70%                                         | Không làm chậm merge                                                                                                        | Coverage có thể tụt mà không bị chặn                     |
| Test tích hợp chỉ cho truy vấn tự viết, migration, luồng phân quyền; Testcontainers PostgreSQL; tên `*IT`; một container cho cả lần chạy; chạy song song | Test tích hợp cho mọi service; H2                        | H2 khác hành vi SQL và Flyway; ít test tích hợp giữ CI nhanh                                                                | Logic còn lại chỉ có test đơn vị với Mockito             |
| CI hai tầng: PR vào `dev` chạy test đơn vị; PR vào `main` và lần chạy hằng đêm trên `dev` chạy thêm test tích hợp                                        | Test tích hợp ở mọi PR                                   | PR vào `dev` không phải chờ lâu; `main` là đợt chốt cho tester; chạy hằng đêm để lỗi tích hợp không dồn đến lúc chốt        | Lỗi tích hợp có thể nằm ở `dev` tới lần chạy đêm         |
| Truyền `X-Request-Id` và in vào log                                                                                                                      | Log JSON có cấu trúc                                     | Đủ để lần theo một request qua web, core, ai                                                                                | Chưa lọc log theo trường được. Mới là rule, chưa có code |
| `KPA_ENV=prod` thiếu `DB_PASSWORD`, `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY` thì không khởi động                                                              | Chạy với giá trị dev mặc định                            | Không vô tình chạy môi trường thật bằng mật khẩu dev                                                                        | Mới là rule, chưa có code                                |
| Hook `commit-msg` kiểm `type(scope): description`                                                                                                        | Chỉ dựa vào tự giác                                      | Bắt commit sai định dạng ngay trên máy                                                                                      | Máy không có lefthook thì hook không chạy                |
| Squash merge, tiêu đề PR là commit message                                                                                                               | Merge commit, rebase                                     | Mỗi PR thành một commit trên nhánh đích                                                                                     | Mất lịch sử commit nhỏ trong PR                          |
| Migration: không sửa migration đã merge, tên `V<số>__<mô_tả>.sql`, mỗi migration một việc, chỉ module sở hữu bảng được ghi; chỉ có ở core                |                                                          | Lịch sử schema không bị viết lại; HLD chốt `ai` không có PostgreSQL                                                         | Sửa sai phải thêm migration mới                          |
| API: `/api/v1/<tài-nguyên-số-nhiều-kebab-case>`, danh sách luôn phân trang bằng `PageResponse`, không động từ trong URL                                  |                                                          | Một kiểu đường dẫn cho mọi module                                                                                           |                                                          |
| Không dùng Dependabot                                                                                                                                    | Dependabot cho cảnh báo và PR cập nhật bảo mật           | Chưa cần ở quy mô đồ án                                                                                                     | Lỗ hổng thư viện không được báo tự động                  |
| Form web: `react-hook-form` + `zod`; dữ liệu server giữ ở TanStack Query                                                                                 |                                                          | Kiểu TypeScript suy ra từ schema `zod`; không copy dữ liệu server sang state riêng                                          |                                                          |
| Java: chỉ constructor injection, trả `Optional` thay vì `null`                                                                                           | Field injection `@Autowired`                             | Dễ test, phụ thuộc rõ ràng                                                                                                  |                                                          |
| Phân quyền: mọi endpoint mặc định phải đăng nhập; kiểm quyền theo workspace ở tầng service                                                               | Kiểm ở controller                                        | Không tin dữ liệu client, một chỗ kiểm cho mỗi nghiệp vụ                                                                    |                                                          |

## 4. Rủi ro và cách kiểm tra

| Rủi ro                                         | Kiểm tra                                                                                                                 | Kết quả                    |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| Reformat làm hỏng build hoặc test core         | `./mvnw -q verify`                                                                                                       | Qua                        |
| Cấu hình Python sai                            | `ruff check`, `ruff format --check`, `mypy app tests`, `pytest` trên Python 3.12 (qua `uv`)                              | Qua, 2 test                |
| Prettier hoặc `strict` làm hỏng web            | `npm test`, `tsc -b`                                                                                                     | Qua                        |
| Hook `commit-msg` chặn sai                     | Thử với 3 message đúng và sai                                                                                            | Kết quả đúng               |
| Hook `ai-lint` bỏ qua im lặng khi thiếu `ruff` | Hook tìm `ruff` trên `PATH`, rồi `services/ai/.venv`, rồi `python -m ruff`; không thấy thì chặn commit kèm hướng dẫn cài | Đã sửa sau review của Minh |

## 5. PR

https://github.com/KnowPathAI/knowpath-ai/pull/6

## 6. Còn mở

- Ví dụ theo module bổ sung khi module đầu tiên có code (Sprint 1).
- Filter `X-Request-Id`, fail-fast `KPA_ENV`, CI hai tầng, bảng mã lỗi: mục 7 của [`../rules/coding-rules.md`](../rules/coding-rules.md).
- Tiêu chí "cả nhóm đã đọc và đồng ý" của Jira: cần mọi người xác nhận trên task.
- Luật commit/branch có thể tách khỏi `coding-rules.md` sang `git-conventions.md`. Chưa chốt; quyết định khi review PR #6.
