# SCRUM-308: Mock UI Chat có citation, MCP và Admin Portal

| Thông tin        | Nội dung                                                         |
| ---------------- | ---------------------------------------------------------------- |
| Task             | [KPA S13b: mock UI] https://bro73.atlassian.net/browse/SCRUM-308 |
| PR               | https://github.com/KnowPathAI/knowpath-ai/pull/40                |
| Người làm docs   | Từ Phúc Nguyên                                                   |
| Người review     | Hải Đăng                                                         |
| Version hiện tại | 2                                                                |

| Version | Ngày       | Người làm docs | Thay đổi                                                                                                                                           |
| ------- | ---------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1       | 2026-12-21 | Từ Phúc Nguyên | Bản đầu                                                                                                                                            |
| 2       | 2026-12-22 | Từ Phúc Nguyên | Sửa theo review: câu hỏi dài tự xuống dòng, dialog thêm model vừa khung và lưu Request Options; cấu hình Vitest nạp được react-router trên Windows |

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

Tự kiểm tra: `cd apps/web && npm run dev`, mở `/qa`, `/mcp` (rồi bấm một client, `/mcp/:id`), `/admin`, `/admin/users`, `/admin/monitoring`, `/admin/activity`.

### Thay đổi ngoài thư mục feature

PR này chạm vài file ngoài `features/qa`, `features/mcp`, `features/admin`; cần Hải Đăng (chủ shared UI và app shell) xem:

| File                                     | Thay đổi                                                                                                                      |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `components/shared/brand-logo.tsx` (mới) | Huy hiệu logo, nhận `src` tùy chọn. Chưa có ví dụ trong `/design`                                                             |
| `lib/demo-state.ts` (mới)                | Hook đọc `?state=loading\|empty\|error`, dùng chung cho ba feature                                                            |
| `app/root-layout.tsx`                    | Thêm mục MCP vào rail, trái quy tắc không thêm mục rail; MCP cần một lối vào                                                  |
| `public/logos/*.svg` (9 file)            | Logo lấy từ LobeHub Icons, trái quy tắc không dùng logo của sản phẩm khác trong `design-system.md`; cần quyết định giữ hay bỏ |
| `docs/ui/mock-ui-ownership.md`           | Cập nhật dòng của SCRUM-308 theo route và trang thực tế                                                                       |

AI hỗ trợ: Claude Code viết component, mock data, test và bản nháp doc; người làm chốt phạm vi từng màn hình qua phỏng vấn và chỉnh giao diện theo ảnh tham chiếu.

## 3. Quyết định và đánh đổi

| Quyết định                                                           | Phương án khác                | Lý do chọn                                                             | Đánh đổi                                                                                     |
| -------------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Hỏi luôn đọc cả kho, không có chọn phạm vi                           | Chọn thư mục, vài tài liệu    | Theo yêu cầu của người làm: câu hỏi phải đọc mọi tài liệu              | Bỏ một phần user story Scoped Questions                                                      |
| Không có công tắc Agent Mode; câu trả lời hiện các bước dùng tool    | Công tắc Agent Mode riêng     | Chat đã là agent; chưa chốt có deep research hay không                 | Chưa thể hiện chế độ chạy lâu                                                                |
| Citation mở popover chỉ có chunk được trích, chưa có trang xem nguồn | Cột bên cạnh chat (SidePanel) | Theo ảnh tham chiếu: không chiếm chỗ của chat                          | Lệch `design-system.md` (dùng SidePanel cho tài liệu); chưa mở được trang PDF hay đoạn video |
| Logo thương hiệu thật từ LobeHub Icons, huy hiệu chữ cái khi thiếu   | Chỉ dùng huy hiệu chữ cái     | Người làm yêu cầu có logo; giao diện dễ nhận ra hơn                    | Trái quy tắc không dùng logo sản phẩm khác; chờ Hải Đăng quyết định                          |
| MCP chia theo client, token nằm trong từng client                    | Một danh sách token phẳng     | Theo ảnh tham chiếu: ít chữ, bấm vào mới thấy token                    | Thêm một route `/mcp/:id`                                                                    |
| Trang Models theo bố cục ba cột                                      | Danh sách provider đơn giản   | Theo ảnh tham chiếu; xem và bật model theo provider nhanh hơn          | Mock data lớn hơn                                                                            |
| Trạng thái demo bằng `?state=` ở `lib/demo-state.ts`, ngoài mô phỏng | Chỉ mô phỏng, hoặc nút chuyển | Reviewer mở thẳng một trạng thái bằng URL                              | Một hook dùng chung giữa ba feature                                                          |
| Thêm route `/admin/users`, `/admin/activity` và mục MCP ở rail       | Để ngoài task                 | Story F38 cần quản lý người dùng và nhật ký hoạt động; MCP cần lối vào | Vượt "2–4 màn hình" của Jira và quy tắc không thêm rail; description Jira đã sửa theo        |
| Màn Activity log dùng `Table` dựng tay, dòng mở được                 | `DataTable` dùng chung        | `DataTable` chưa hỗ trợ dòng mở rộng                                   | Lặp một ít logic bảng                                                                        |
| Biểu mẫu dùng `useState`, không dùng react-hook-form và zod          | Theo `coding-rules.md` mục 5  | Chỉ là mock, không có API để kiểm tra                                  | Phải viết lại khi có backend                                                                 |
| Bong bóng câu hỏi của người dùng màu `primary`                       | Màu `ink` theo design system  | Dễ phân biệt với câu trả lời trên nền sáng                             | Lệch design system                                                                           |

## 4. Kiểm tra đã chạy

Trong `apps/web`:

| Lệnh                                                                  | Kết quả                                                                                                                                                              |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx tsc -b`                                                          | Không lỗi                                                                                                                                                            |
| `npx oxlint`                                                          | 0 lỗi; 2 cảnh báo `only-export-components` có sẵn ở `ui/button.tsx` và `auth-context.tsx`                                                                            |
| `npx vitest run`                                                      | 25 file, 133 test qua (7 file mới: chat, MCP, models và quota, users, monitoring, routes admin, activity log; thêm 3 test giữ tham số và hạn mức đã lưu khi đổi tab) |
| `npx prettier --check .`                                              | Qua                                                                                                                                                                  |
| `npm run build`                                                       | Qua                                                                                                                                                                  |
| `npx playwright test tests/ui/layout.spec.ts tests/ui/review.spec.ts` | 65 test qua trên 5 viewport (320, 390, 768, 1024, 1366), sáng và tối; gồm đo cuộn ngang vùng làm việc của Admin và MCP                                               |

Màn hình hẹp (320, 390, 768) và chế độ tối đã được kiểm bằng Playwright sau vòng review của Hải Đăng. Chưa kiểm tra trên Safari và thiết bị thật; `BrandLogo` có nền trắng cố định nên cần nhìn kỹ ở chế độ tối.

## 5. PR

(Điền link PR sau khi mở.)

## 6. Còn mở

| Việc                                                      | Điều kiện                                                         |
| --------------------------------------------------------- | ----------------------------------------------------------------- |
| Chốt Agent Mode có deep research hay không                | PM xác nhận                                                       |
| Citation tới trang PDF và đoạn video                      | Có viewer thật ở task sau                                         |
| Màn học viên nhập API key riêng (BYOK, F37 phía học viên) | Chưa làm theo quyết định của người làm; làm khi có trang Settings |
| Quyết định giữ hay bỏ logo bên thứ ba                     | Hải Đăng                                                          |
| Xem lại chế độ tối và màn hình hẹp                        | Reviewer                                                          |
