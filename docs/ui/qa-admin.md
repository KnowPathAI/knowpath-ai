# Luồng người dùng: Chat có citation, MCP và Admin

| Thông tin        | Nội dung                                                         |
| ---------------- | ---------------------------------------------------------------- |
| Task             | [KPA S13b: mock UI] https://bro73.atlassian.net/browse/SCRUM-308 |
| Người làm docs   | Từ Phúc Nguyên                                                   |
| Người review     | Hải Đăng                                                         |
| Version hiện tại | 1                                                                |

| Version | Ngày       | Người làm docs | Thay đổi |
| ------- | ---------- | -------------- | -------- |
| 1       | 2026-12-21 | Từ Phúc Nguyên | Bản đầu  |

Mọi màn hình là mock: dữ liệu ở `apps/web/src/mocks/qa-admin.ts`, không gọi API. Mỗi trang xem được ba trạng thái bằng URL: thêm `?state=loading`, `?state=empty` hoặc `?state=error`. Bấm "Try again" ở trạng thái lỗi sẽ bỏ tham số này.

## 1. Chat có citation (`/qa`)

Hỏi luôn đọc toàn bộ tài liệu trong kho của workspace, không có bước chọn phạm vi; dòng nhỏ dưới ô nhập ghi "Searching all N documents".

| Bước | Người dùng làm                      | Hệ thống phản hồi                                                                                            |
| ---- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 1    | Mở `/qa`                            | Chat đầu tiên đã có một câu hỏi và câu trả lời mẫu. Chat mới hiện trạng thái trống kèm ba câu hỏi gợi ý      |
| 2    | Gõ câu hỏi, nhấn Enter hoặc nút gửi | Câu hỏi hiện ngay, vùng trả lời hiện skeleton khoảng 1 giây, rồi ra câu trả lời có số citation `[1] [2]`     |
| 3    | Mở khối "Steps" của câu trả lời     | Các bước agent đã làm: tìm, đọc tài liệu nào, tìm lại                                                        |
| 4    | Bấm số citation                     | Tài liệu mở bên cạnh (hộp thoại trên màn hình hẹp), cuộn tới đúng đoạn (chunk) được trích và tô sáng đoạn đó |
| 5    | Bấm "Save to wiki"                  | Hộp thoại chọn tên trang và thư mục; lưu xong hiện dòng xác nhận dưới câu trả lời (chưa tạo trang thật)      |
| 6    | Bấm "Report a problem"              | Chọn "câu trả lời sai" hoặc "citation không đúng", ghi chú tùy ý, gửi thì hiện lời cảm ơn                    |

Trạng thái: loading (skeleton), empty (chat mới), error khi tải chat (`?state=error`), error khi viết câu trả lời (gõ câu hỏi có từ "lỗi" hoặc "error", bấm "Try again" thì ra câu trả lời).

## 2. Token MCP (`/mcp`)

| Bước | Người dùng làm                     | Hệ thống phản hồi                                                                                                                  |
| ---- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Mở `/mcp`                          | Danh sách token: tên, quyền (Read only hoặc Read and write), lần dùng gần nhất, ngày hết hạn; bên dưới là endpoint và cấu hình mẫu |
| 2    | Bấm "Create token"                 | Hộp thoại: tên, quyền, thời hạn. Đổi quyền thì danh sách tool token gọi được đổi theo (quyền đọc không có tool ghi)                |
| 3    | Bấm "Create token" trong hộp thoại | Thiếu tên thì báo lỗi; hợp lệ thì hiện token một lần với nút Reveal và Copy. Ẩn đi là không xem lại được                           |
| 4    | Bấm "Revoke" ở một token           | Hộp thoại xác nhận; đồng ý thì hàng biến mất và có dòng thông báo                                                                  |

Trạng thái: loading, empty ("No tokens yet"), error.

## 3. Admin

Menu bên trái có ba mục.

**Providers and quota (`/admin`)**, hai tab:

- Providers: danh sách theo thứ tự fallback (provider bật đầu tiên là Primary). Mũi tên đổi thứ tự, công tắc bật tắt, "Test connection" (Ollama cố ý báo lỗi để thấy trạng thái thất bại), "Edit" mở hộp thoại, "Add provider" thêm mới.
- Quota: mức dùng token theo workspace và theo học viên bằng thanh `UsageMeter`; "Edit limit" đổi hạn mức, để trống là không giới hạn.

**Users (`/admin/users`)**: tìm theo tên hoặc email, lọc theo trạng thái, phân trang 5 người mỗi trang, Suspend hoặc Restore, Delete có hộp thoại xác nhận.

**Monitoring (`/admin/monitoring`)**: chọn 24h, 7d hoặc 30d. Gồm số liệu chính (câu hỏi, độ trễ p95, token, chi phí), biểu đồ độ trễ và token, bảng sức khỏe dịch vụ, bảng job nền, kết quả đánh giá AI từ CI so với mục tiêu.

## 4. Việc còn mở

- Agent Mode dạng deep research (chạy lâu, báo tiến độ): hiện mới có khối "Steps" trong câu trả lời. Cần chốt hành vi với PM.
- Citation tới trang PDF hoặc đoạn video: mock chỉ mở chunk văn bản.
- Học viên tự nhập API key (BYOK) và kiểm duyệt wiki công khai chưa có màn hình.
- Chọn phạm vi hỏi (thư mục, vài tài liệu) bỏ có chủ ý: hỏi luôn đọc cả kho.
