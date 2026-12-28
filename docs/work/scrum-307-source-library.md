# SCRUM-307 · Mock UI thư viện nguồn

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-307](https://bro73.atlassian.net/browse/SCRUM-307) |
| PR | [#36](https://github.com/KnowPathAI/knowpath-ai/pull/36) |
| Người làm docs | Dương Hồng Minh |
| Người review | Hải Đăng, Từ Phúc Nguyên |
| Version hiện tại | 4 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-17 | Dương Hồng Minh | Ghép ba màn hình với UI kit, mô phỏng xử lý file và kiểm thử trình duyệt |
| 2 | 2026-12-18 | Dương Hồng Minh | Đồng bộ dev, kiểm tra lại 63 unit test và 100 lượt Playwright, thêm liên kết PR |
| 3 | 2026-12-20 | Dương Hồng Minh | Sửa lỗi tràn tên file khi xác nhận xóa và thêm kiểm thử hồi quy |
| 4 | 2026-12-21 | Dương Hồng Minh | Thêm cây thư mục, chế độ lưới, thả file tại Library và sửa khoảng cách nút thử lại |

## Kết quả

Người học thêm nhiều file, xem tiến độ, thử lại khi lỗi, mở bản xem trước và tìm kiếm trong thư viện và wiki. [Luồng người dùng](../ui/source-library.md) mô tả các trạng thái và cách kiểm tra. Chạy `npm run dev` trong `apps/web` rồi mở `/sources`.

## Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do và đánh đổi |
|---|---|---|
| Đặt state tại route cha Sources | Giữ riêng trong từng màn hình | Tiếp tục xử lý khi chuyển giữa ba route, dữ liệu mất khi rời khu vực hoặc tải lại |
| Dùng FileDropzone, Progress và ProcessStatusBadge từ S05 | Dùng UploadQueueItem với nhãn job chung | Hiển thị đúng bốn trạng thái của nguồn và thông tin thư mục, tag. Feature quản lý thao tác thử lại |
| Dùng Dialog và FilePreview | Gắn panel cố định cạnh bảng | Có đủ chỗ đọc trên tablet, phải đóng hộp thoại để chọn nguồn khác |

## Điều chỉnh theo review ngày 21/12

Theo [góp ý trên PR #36](https://github.com/KnowPathAI/knowpath-ai/pull/36#pullrequestreview-6435067369), mở rộng phần lọc thư mục trên Jira thành điều hướng nhiều cấp. Library và Upload dùng chung đường dẫn để người học không cần chọn lại đích. Bản mẫu dùng đường dẫn làm định danh vì chưa hỗ trợ đổi tên hoặc di chuyển thư mục. Khi nối API, dùng ID từ core.

Cả ba trang dùng chung thông báo lỗi. Nút **Try again** nằm dưới thông báo, cách 12 px. Kiểm thử trình duyệt đo khoảng cách, thử tạo tên trùng, thả cả file hợp lệ và sai định dạng, tìm khác thư mục, chuyển chế độ xem và tạo thư mục con từ Upload.

## Kiểm tra đã chạy

Codex hỗ trợ triển khai, viết test và tài liệu. Dùng Node 26.5.1 sau `npm ci` trong `apps/web`.

- `npm run format:check`, `npm run lint` và build đạt. Hai cảnh báo Fast Refresh cũ ở button và auth-context. Vite cảnh báo về kích thước bundle.
- `npm test` đạt 64 test, gồm ba test tìm kiếm và một test phân biệt thư mục con trực tiếp với các đường dẫn cùng tiền tố. Kiểm tra lọc không phân biệt hoa thường, khớp trích đoạn và chuỗi trống.
- Kiểm tra bằng mắt Library ở 1280×760 và 320×740, cây thư mục Upload ở 320×740. `npm run test:ui` đạt 120/120 bài, gồm 40 lượt cho Sources. Playwright chạy trên Chromium từ 320×740 đến 1366×768, gồm tablet dọc và ngang.

## Xác nhận xóa file có tên dài

Theo [góp ý trên #36](https://github.com/KnowPathAI/knowpath-ai/pull/36#discussion_r4991095964), thử tên gồm 180 chữ a và đuôi .md ở 320×740. Tên liền mạch khiến nội dung rộng 1.476 px trong hộp thoại rộng 288 px. Tách tên file khỏi mô tả và dùng `wrap-anywhere` để hiển thị đủ tên trên nhiều dòng.

Playwright kiểm tra tên đầy đủ và hộp thoại không tràn ngang ở cả năm kích thước. Hủy xóa từ hàng đợi rồi xác nhận xóa từ thư viện.

## PR

[PR #36](https://github.com/KnowPathAI/knowpath-ai/pull/36) từ `mingsensei/feat-source-library` vào `dev`.

## Còn mở

Khi có API, nối dữ liệu theo workspace, thay xử lý giả lập bằng job và đồng bộ kết quả tìm kiếm. Chưa có bản `KnowPathAI_PhanCong_Module.docx` trong workspace để đối chiếu từng user story. Dùng tiêu chí Jira, HLD và phạm vi [phân công UI](../ui/mock-ui-ownership.md).
