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

Dựng các màn hình mock cho phần hỏi đáp có citation, quản lý MCP và Admin Portal để cả nhóm và PM click thử luồng chính trước khi có backend.

## 2. Kết quả

| Route               | Màn hình                                                                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/qa`               | Chat có citation bấm được, mở popover với đúng chunk được trích; bước dùng tool và thẻ nguồn; menu `/` với các tùy chọn; chọn model; lưu thành trang wiki; báo sai                   |
| `/mcp`, `/mcp/:id`  | Danh sách client có logo; trang chi tiết có token (tạo với xem trước tool theo quyền, hiện secret một lần, thu hồi), hướng dẫn kết nối, quyền của từng tool                          |
| `/admin`            | Models (ba cột: provider có logo, danh sách model có công tắc, chi tiết model), API keys (thứ tự fallback, test kết nối) và Quota (mức dùng theo workspace và học viên, sửa hạn mức) |
| `/admin/users`      | Tìm, lọc, phân trang, khóa hoặc mở khóa, xóa tài khoản                                                                                                                               |
| `/admin/activity`   | Nhật ký hoạt động: tìm, lọc theo thời gian và hành động, bấm một dòng để xem chi tiết và giá trị trước sau (F38)                                                                     |
| `/admin/monitoring` | Số liệu chính, biểu đồ, sức khỏe dịch vụ, job nền, kết quả đánh giá AI                                                                                                               |

Luồng chi tiết ở [docs/ui/qa-admin.md](../ui/qa-admin.md). Mỗi trang xem được loading, empty, error bằng `?state=loading|empty|error`. Rail bên trái có thêm mục MCP.

Tự kiểm tra: `cd apps/web && npm run dev`, mở `/qa`, `/mcp`, `/admin`, `/admin/users`, `/admin/monitoring`.

AI hỗ trợ: Claude Code viết component, mock data, test và bản nháp doc; người làm chốt phạm vi từng màn hình qua phỏng vấn và chỉnh giao diện theo ảnh tham chiếu.

## 3. Quyết định và đánh đổi

| Quyết định                                                           | Phương án khác                | Lý do chọn                                                    | Đánh đổi                                                |
| -------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------- | ------------------------------------------------------- |
| Hỏi luôn đọc cả kho, không có chọn phạm vi                           | Chọn thư mục, vài tài liệu    | Theo yêu cầu của người làm: câu hỏi phải đọc mọi tài liệu     | Bỏ một phần user story Scoped Questions                 |
| Không có công tắc Agent Mode; câu trả lời hiện các bước dùng tool    | Công tắc Agent Mode riêng     | Chat đã là agent; chưa chốt có deep research hay không        | Chưa thể hiện chế độ chạy lâu                           |
| Citation mở popover với chunk được trích, có nút View source         | Cột bên cạnh chat             | Theo ảnh tham chiếu: không chiếm chỗ của chat                 | Chưa mở được trang PDF hay đoạn video                   |
| Logo là huy hiệu chữ cái (`BrandLogo`)                               | Nhúng logo thương hiệu thật   | Repo chưa có file logo; có ảnh thì chỉ cần truyền `src`       | Chưa giống logo thật                                    |
| MCP chia theo client, token nằm trong từng client                    | Một danh sách token phẳng     | Theo ảnh tham chiếu: ít chữ, bấm vào mới thấy token           | Thêm một route `/mcp/:id`                               |
| Trang Models theo bố cục ba cột                                      | Danh sách provider đơn giản   | Theo ảnh tham chiếu; xem và bật model theo provider nhanh hơn | Mock data lớn hơn                                       |
| Trạng thái demo bằng `?state=` ở `lib/demo-state.ts`, ngoài mô phỏng | Chỉ mô phỏng, hoặc nút chuyển | Reviewer mở thẳng một trạng thái bằng URL                     | Một hook dùng chung giữa ba feature                     |
| Thêm route `/admin/users` và mục MCP ở rail                          | Để ngoài task                 | Đề cương có User and Quota Management; MCP cần lối vào        | Vượt "2–4 màn hình" của Jira và quy tắc không thêm rail |

## 4. Kiểm tra đã chạy

Trong `apps/web`:

| Lệnh                     | Kết quả                                                                                         |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| `npx tsc -b`             | Không lỗi                                                                                       |
| `npx oxlint`             | 0 lỗi; 2 cảnh báo `only-export-components` có sẵn ở `ui/button.tsx` và `auth-context.tsx`       |
| `npx vitest run`         | 25 file, 129 test qua (6 file mới: chat, MCP, models và quota, users, monitoring, routes admin) |
| `npx prettier --check .` | Qua                                                                                             |
| `npm run build`          | Qua                                                                                             |

Chưa kiểm tra: chế độ tối và màn hình hẹp. Giao diện đã được người làm xem trên trình duyệt và chỉnh theo ảnh tham chiếu.

## 5. PR

(Điền link PR sau khi mở.)

## 6. Còn mở

| Việc                                                      | Điều kiện                                                         |
| --------------------------------------------------------- | ----------------------------------------------------------------- |
| Chốt Agent Mode có deep research hay không                | PM xác nhận                                                       |
| Citation tới trang PDF và đoạn video                      | Có viewer thật ở task sau                                         |
| Màn học viên nhập API key riêng (BYOK, F37 phía học viên) | Chưa làm theo quyết định của người làm; làm khi có trang Settings |
| Thay huy hiệu chữ cái bằng logo thật                      | Có file logo                                                      |
| Xem lại chế độ tối và màn hình hẹp                        | Trước khi gán Reviewer                                            |
