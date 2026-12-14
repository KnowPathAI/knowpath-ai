# SCRUM-301: Quy tắc coding, linter, formatter

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S07: rules] https://bro73.atlassian.net/browse/SCRUM-301 |
| PR | https://github.com/KnowPathAI/knowpath-ai/pull/6 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh, Hải Đăng |
| Version hiện tại | 2 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-11 | Từ Phúc Nguyên | Bản đầu |
| 2 | 2026-12-14 | Từ Phúc Nguyên | Ghi lại phần làm thêm sau review; sửa phần ghi sai về Python; khớp HLD |

Nội dung quy tắc nằm ở [`../coding-rules.md`](../coding-rules.md). File này ghi lại các lựa chọn công cụ khi làm task.

## 1. Lựa chọn công cụ

| Tầng | Chọn | Vì sao |
|---|---|---|
| Java format | Spotless + palantir-java-format | Tự sửa được (`spotless:apply`), khác Checkstyle chỉ báo lỗi. Palantir dùng 4 space và dòng dài 120 ký tự, khớp code hiện có nên diff reformat nhỏ |
| TS lint | Giữ oxlint | Đã có từ S01, nhanh hơn ESLint. Jira ghi "ESLint và Prettier", thay ESLint bằng oxlint |
| TS format | Prettier (không semicolon, nháy đơn, rộng 120) | Khớp style code hiện có |
| Python | ruff (lint + format), mypy strict, pytest | Đã khai báo trong `pyproject.toml` từ S01. Đã chạy qua trên Python 3.12 (cài bằng `uv`) |
| Hook commit-msg | `scripts/check-commit-msg.mjs` qua lefthook | Chặn commit sai dạng `type(scope): description` ngay trên máy |
| Pre-commit | lefthook | Một binary cài qua npm, chạy được cho cả ba ngôn ngữ; framework `pre-commit` bắt mọi dev cài Python |

## 2. Việc đã làm thêm ngoài yêu cầu

- `.gitattributes` ép LF: máy Windows bật `autocrlf` làm mọi diff đầy nhiễu CRLF.
- `ErrorCode` tách thành interface cùng `CommonErrorCode`, mỗi module tự có enum mã lỗi riêng; `services/ai` trả lỗi `problem+json` có trường `code` cùng quy ước với core.
- `.github/CODEOWNERS` gán chủ sở hữu cho `common/` của hai backend và `docs/coding-rules.md`.
- Hook `ai-lint` tìm `ruff` trên `PATH`, rồi `services/ai/.venv`, rồi `python -m ruff`; không thấy thì chặn commit kèm hướng dẫn cài (trước đó hook bỏ qua im lặng nên che mất lỗi thật).
- Sửa lỗi `ruff` (dòng dài) và thêm `services/ai/tests/test_errors.py` để `pytest` có test chạy.
- Chỉnh phần `docs/coding-rules.md` và các chú thích về `services/ai` cho khớp HLD: `ai` không đụng PostgreSQL, không gọi ngược core, migration chỉ có ở core.

## 3. Kiểm tra đã chạy

| Tầng | Lệnh | Kết quả |
|---|---|---|
| `services/ai` | `ruff check`, `ruff format --check`, `mypy app tests`, `pytest` | Qua, 2 test |
| `services/core` | `./mvnw -q verify` | Qua |
| `apps/web` | `npm test`, `tsc -b` | Qua |

## 4. Còn mở

- Ví dụ theo module bổ sung khi module đầu tiên có code (Sprint 1).
- Các việc còn lại của quy tắc (filter `X-Request-Id`, fail-fast `KPA_ENV`, CI hai tầng, bảng mã lỗi) nằm ở mục 7 của [`../coding-rules.md`](../coding-rules.md).
- `docs/coding-rules.md` còn nhắc luật commit/branch; sau này có thể tách sang `git-conventions.md`.
