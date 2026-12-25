# SCRUM-315 · Nguồn và job xử lý

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315) |
| Người làm docs | Dương Hồng Minh |
| Người review | Từ Phúc Nguyên |
| Version hiện tại | 1 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 25/12/2026 | Dương Hồng Minh | Phân tích vòng đời PDF và luồng trích dẫn |

## Kết quả và cách làm

[Phần A](../research/sprint-1/01-minh.md#phần-a--phân-tích-module) theo dấu lich.pdf tới M5. [Hai sơ đồ và bảng xác nhận](../research/sprint-1/01-minh.md#phần-a--sơ-đồ-và-xác-nhận-phụ-thuộc) thể hiện cả lỗi và trường hợp thu hồi quyền. Đọc HLD, đối chiếu UI thư viện với V2, V3 và lần theo J9 khi giao lặp.

## Quyết định và đánh đổi

| Chọn | Phương án khác | Lý do và hệ quả |
|---|---|---|
| Web PUT trực tiếp | Java chuyển tiếp file | Giảm tải Java, web xử lý URL hết hạn, Java xác minh lại trước khi Python đọc |
| Khóa đoạn cố định và cập nhật có điều kiện | Chỉ lọc trùng ở core | Python tránh tạo thêm đoạn, Java tránh ghi hai kết quả, web thấy một lần hoàn tất. Cần giữ cấu hình từng lượt |
| Ẩn trước khi dọn | Đợi xóa chỉ mục xong | Java thu hẹp phạm vi ngay, Python dọn sau, web cần trạng thái nguồn đã ẩn |

## Kiểm tra và phạm vi

Đối chiếu thủ công các trạng thái, khóa ghép, trường lỗi và vị trí trích dẫn với migration. `git diff --cached --check` không báo lỗi ở các phần đã viết. Chưa chạy luồng dịch vụ. Giữ phạm vi Markdown theo Jira, không sửa code, schema hay mô tả task.

## Còn mở

Chưa chốt quyền, ngưỡng byte, phiên bản chỉ mục, hợp đồng Chat, Wiki và thông báo. Xem bảng phương án hạn 29/12/2026. Chưa có xác nhận hoặc review.
