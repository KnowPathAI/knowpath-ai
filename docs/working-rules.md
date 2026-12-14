# Quy tắc làm việc

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S07: rules] https://bro73.atlassian.net/browse/SCRUM-301 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh, Hải Đăng |
| Version hiện tại | 2 |

| Version | Người làm docs | Thay đổi |
|---|---|---|
| 1 | Từ Phúc Nguyên | Bản đầu |
| 2 | Từ Phúc Nguyên | Chuyển hướng dẫn chi tiết về work doc sang `work-doc-guide.md` |

Quy tắc code nằm ở [coding-rules.md](coding-rules.md). File này ghi cách nhóm làm một task, từ
Jira đến PR và tài liệu.

## 1. Work doc cho mỗi task

| Mục | Quy tắc |
|---|---|
| Có work doc | Mỗi task Jira có một work doc `docs/work/<jira-key>-<slug>.md` (chữ thường), tạo trong cùng PR của task |
| Nội dung | Theo khuôn của loại task trong [work-doc-guide.md](work-doc-guide.md); tối thiểu: task làm gì, quyết định riêng và lý do, link PR, việc còn mở |
| Quyết định lâu dài | Chuyển vào knowledge doc tương ứng; work doc chỉ link tới |
| Đổi phạm vi | Làm khác mô tả Jira thì sửa description Jira cho khớp và ghi lý do vào work doc |

## 2. PR và commit

| Mục | Quy tắc |
|---|---|
| Phạm vi PR | Mỗi PR chỉ chứa file của task đó |
| Tiêu đề PR, commit | `type(scope): description`, chi tiết ở [coding-rules.md](coding-rules.md) mục 2 |
| Mô tả PR | Điền đủ mọi mục của `.github/PULL_REQUEST_TEMPLATE.md` |

## 3. Tài liệu

| Mục | Quy tắc |
|---|---|
| Ngôn ngữ | Tài liệu làm việc trong repo (`docs/`, trừ `README.md`) viết tiếng Việt. Mọi `README.md` và tài liệu nộp giảng viên viết tiếng Anh. Code và comment tiếng Anh ([coding-rules.md](coding-rules.md) mục 2) |
| Sơ đồ | Chỉ commit ảnh `.png` vào `docs/`, không commit file nguồn `.drawio` |
| Đặt tên | Theo [README.md](README.md); tài liệu trên Drive theo [drive-naming.md](drive-naming.md) |
