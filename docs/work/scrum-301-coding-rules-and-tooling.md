# SCRUM-301: Quy tắc coding, linter, formatter

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S07: rules] https://bro73.atlassian.net/browse/SCRUM-301 |
| PR | https://github.com/KnowPathAI/knowpath-ai/pull/6 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh, Hải Đăng |
| Version hiện tại | 1 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-11 | Từ Phúc Nguyên | Bản đầu |

Nội dung quy tắc nằm ở [`../coding-rules.md`](../coding-rules.md). File này ghi lại các lựa chọn công cụ khi làm task.

## 1. Lựa chọn công cụ

| Tầng | Chọn | Vì sao |
|---|---|---|
| Java format | Spotless + palantir-java-format | Tự sửa được (`spotless:apply`), khác Checkstyle chỉ báo lỗi. Palantir dùng 4 space và dòng dài 120 ký tự, khớp code hiện có nên diff reformat nhỏ |
| TS lint | Giữ oxlint | Đã có từ S01, nhanh hơn ESLint. Jira ghi "ESLint và Prettier", thay ESLint bằng oxlint |
| TS format | Prettier (không semicolon, nháy đơn, rộng 120) | Khớp style code hiện có |
| Python | ruff (lint + format), mypy strict, pytest | Đã khai báo trong `pyproject.toml` từ S01 |
| Pre-commit | lefthook | Một binary cài qua npm, chạy được cho cả ba ngôn ngữ; framework `pre-commit` bắt mọi dev cài Python |

## 2. Việc đã làm thêm ngoài yêu cầu

- `.gitattributes` ép LF: máy Windows bật `autocrlf` làm mọi diff đầy nhiễu CRLF.

## 3. Còn mở

- Ví dụ mẫu chạy được: core `MapperToolchainTest`, web `src/test/api-error.test.ts`, ai `tests/test_errors.py` (chưa chạy, không có Python). Ví dụ theo module sẽ bổ sung khi module đầu tiên có code (Sprint 1).
- Cấu hình `ruff`, `mypy`, `pytest` của `services/ai` chưa được chạy (máy tác giả không có Python).
- `docs/coding-rules.md` còn nhắc luật commit/branch; sau này có thể tách sang `git-conventions.md`.
