# Quy tắc làm việc

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S07: rules] https://bro73.atlassian.net/browse/SCRUM-301 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh, Hải Đăng |
| Version hiện tại | 1 |

| Version | Người làm docs | Thay đổi |
|---|---|---|
| 1 | Từ Phúc Nguyên | Bản đầu |

Quy tắc code nằm ở [coding-rules.md](coding-rules.md). File này ghi cách nhóm làm một task, từ
Jira đến PR và tài liệu.

## 1. Work doc cho mỗi task

| Mục | Quy tắc |
|---|---|
| Có work doc | Mỗi task Jira có một work doc `docs/work/<jira-key>-<slug>.md` (chữ thường, ví dụ `scrum-296-hld.md`), tạo trong cùng PR của task |
| Mục tối thiểu | Task làm gì; quyết định riêng của người làm ảnh hưởng đến task và lý do; link PR; việc còn mở |
| Mục nên có | Kiểm tra đã chạy (lệnh và kết quả); chỗ khác với đề cương hoặc mô tả Jira |
| Quyết định lâu dài | Quyết định thành quy ước cả nhóm phải theo thì ghi vào knowledge doc tương ứng (`coding-rules.md`, `hld.md`…); work doc chỉ link sang |
| Đổi phạm vi | Làm khác mô tả Jira (thêm, bớt output) thì sửa description Jira cho khớp và ghi lý do vào work doc |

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
