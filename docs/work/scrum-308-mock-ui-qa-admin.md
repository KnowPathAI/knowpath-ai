# SCRUM-308: Mock UI Chat có citation, MCP và Admin Portal

| Thông tin        | Nội dung                                                         |
| ---------------- | ---------------------------------------------------------------- |
| Task             | [KPA S13b: mock UI] https://bro73.atlassian.net/browse/SCRUM-308 |
| PR               | Xem mục 5                                                        |
| Người làm docs   | Từ Phúc Nguyên                                                   |
| Người review     | Hải Đăng                                                         |
| Version hiện tại | 1                                                                |

| Version | Ngày       | Người làm docs | Thay đổi |
| ------- | ---------- | -------------- | -------- |
| 1       | 2026-12-21 | Từ Phúc Nguyên | Bản đầu  |

## 1. Task làm gì

Dựng các màn hình mock cho phần hỏi đáp có citation, quản lý token MCP và Admin Portal để cả nhóm và PM click thử luồng chính trước khi có backend.

## 2. Kết quả

| Route               | Màn hình                                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `/qa`               | Chat có citation bấm được; tài liệu mở bên cạnh và tô sáng đúng chunk được trích; khối các bước của agent; lưu thành trang wiki; báo sai |
| `/mcp`              | Danh sách token, tạo token (xem trước tool theo quyền, hiện secret một lần), thu hồi, hướng dẫn kết nối                                  |
| `/admin`            | Providers (thứ tự fallback, bật tắt, test kết nối, sửa) và Quota (mức dùng theo workspace và học viên, sửa hạn mức)                      |
| `/admin/users`      | Tìm, lọc, phân trang, khóa hoặc mở khóa, xóa tài khoản                                                                                   |
| `/admin/monitoring` | Số liệu chính, biểu đồ, sức khỏe dịch vụ, job nền, kết quả đánh giá AI                                                                   |

Luồng chi tiết ở [docs/ui/qa-admin.md](../ui/qa-admin.md). Mỗi trang xem được loading, empty, error bằng `?state=loading|empty|error`.

Tự kiểm tra: `cd apps/web && npm run dev`, mở `/qa`, `/mcp`, `/admin`, `/admin/users`, `/admin/monitoring`.

AI hỗ trợ: Claude Code viết component, mock data, test và bản nháp doc; người làm chốt phạm vi từng màn hình qua phỏng vấn trước khi code.

## 3. Quyết định và đánh đổi

| Quyết định                                                                  | Phương án khác                   | Lý do chọn                                                                            | Đánh đổi                                               |
| --------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Hỏi luôn đọc cả kho, không có chọn phạm vi                                  | Chọn thư mục, vài tài liệu       | Theo yêu cầu của người làm: câu hỏi phải đọc mọi tài liệu                             | Bỏ một phần user story Scoped Questions                |
| Không có công tắc Agent Mode; mỗi câu trả lời có khối "Steps"               | Công tắc Agent Mode riêng        | Chat đã là agent; chưa chốt có deep research hay không                                | Chưa thể hiện chế độ chạy lâu                          |
| Citation mở chunk văn bản, không mở trang PDF hay đoạn video                | Viewer PDF và player thật        | Đủ tiêu chí "mở đúng vị trí trong tài liệu", viewer thật thuộc task backend và render | Chưa thấy cách hiển thị nguồn video                    |
| Trạng thái demo bằng `?state=` ở `lib/demo-state.ts`, ngoài mô phỏng thật   | Chỉ mô phỏng, hoặc nút chuyển    | Reviewer mở thẳng một trạng thái bằng URL                                             | Một hook dùng chung giữa ba feature                    |
| Thêm route `/admin/users` và một mục menu                                   | Để user management ra ngoài task | Đề cương có User and Quota Management và không task mock nào nhận                     | Vượt "2–4 màn hình" của Jira theo quyết định người làm |
| Tài liệu bên cạnh tự viết trong `features/qa/components/document-panel.tsx` | Sửa `SidePanel` cho rộng hơn     | Không sửa component dùng chung trong PR của feature (`mock-ui-ownership.md` mục 1)    | Lặp logic chọn hộp thoại hay cột bên                   |

## 4. Kiểm tra đã chạy

Trong `apps/web`:

| Lệnh                     | Kết quả                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| `npx tsc -b`             | Không lỗi                                                                                         |
| `npx oxlint`             | 0 lỗi; 2 cảnh báo `only-export-components` có sẵn ở `ui/button.tsx` và `auth-context.tsx`         |
| `npx vitest run`         | 24 file, 96 test qua (6 file mới: chat, MCP, providers và quota, users, monitoring, routes admin) |
| `npx prettier --check .` | Qua                                                                                               |
| `npm run build`          | Qua                                                                                               |

Chưa kiểm tra: giao diện trên trình duyệt thật (chưa chụp ảnh các màn hình), chế độ tối, màn hình hẹp.

## 5. PR

(Điền link PR sau khi mở.)

## 6. Còn mở

| Việc                                                     | Điều kiện                    |
| -------------------------------------------------------- | ---------------------------- |
| Chốt Agent Mode có deep research hay không               | PM xác nhận                  |
| Citation tới trang PDF và đoạn video                     | Có viewer thật ở task sau    |
| Màn hình học viên nhập API key (BYOK) và kiểm duyệt wiki | Giao cho task mock còn thiếu |
| Xem lại giao diện trên trình duyệt, chế độ tối, màn hẹp  | Trước khi gán Reviewer       |
