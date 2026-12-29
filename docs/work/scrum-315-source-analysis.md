# SCRUM-315 · Nguồn và job xử lý

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315) |
| Người làm docs | Dương Hồng Minh |
| Người review | Từ Phúc Nguyên |
| Version hiện tại | 4 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 25/12/2026 | Dương Hồng Minh | Phân tích vòng đời PDF và luồng trích dẫn |
| 2 | 28/12/2026 | Dương Hồng Minh | Ghi nhận M1, M2 và K3, tách các điểm cần xác nhận thêm |
| 3 | 29/12/2026 | Dương Hồng Minh | Bổ sung M3 về quyền truy cập sản phẩm khi nguồn gốc đã ẩn |
| 4 | 29/12/2026 | Dương Hồng Minh | Sửa theo review phần A, bổ sung nguồn đa định dạng, phạm vi Chat và Research, ghi nhận N1–N3 |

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

Đối chiếu [M1 và M2 với Tuấn](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10211) và [K3 với Khoa, Tuấn](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10213) ngày 28/12/2026. Chỉ OWNER và ADMIN được ẩn nguồn. Tiến độ chưa đo được khác 0%. Nếu J9 thất bại rồi chạy lại thành công, mỗi lượt có tối đa một thông báo cho người tạo còn quyền.

Đã kiểm số cột bảng, đường dẫn nội bộ, phạm vi phần B và so với V2, V7. Thử ghép hai nhánh tài liệu bằng `git merge-tree` không có xung đột. Các trường tiến độ và khóa chống trùng chưa có trong hai migration trên dev.

Đối chiếu [phản hồi M3 ngày 28/12](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10221) với [bảng xác nhận của Tuấn](https://github.com/KnowPathAI/knowpath-ai/blob/40b6820d8db8110cea7c478643bcc84c47598fb3/docs/research/sprint-1/05-tuan.md#danh-sách-chờ-xác-nhận). Trong ví dụ S7 bị ẩn, cả hai trường hợp đều chặn mở nguồn. Người còn quyền trên sản phẩm có thể xin link tải mới, người mất quyền bị từ chối. Đây là đối chiếu tài liệu, chưa chạy dịch vụ.

## Vòng sửa ngày 29/12

Đối chiếu đề tài SP27_TamTTT_KnowPathAI.docx, [phản hồi Nguyên](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10227) và thiết kế Chat. Mở rộng phân tích ngoài PDF theo yêu cầu review, giữ sản phẩm Jira là Markdown. Phần URL, media, tìm nhanh và xóa hẳn là phương án thảo luận. Chưa thay đổi mô tả Jira, code hay migration. [README nguồn](../specs/source/README.md) giữ quyết định chung.

Kiểm tra tài liệu bằng Mermaid 11, đối chiếu liên kết và tiêu đề đích, số cột bảng và `git diff --check`. Đã so phần B với mẫu trên dev. Mô phỏng chọn lẫn thư mục và file, mất hết quyền, không có kết quả, dừng khi đang phát và thay phiên bản chỉ mục. Chưa chạy dịch vụ, OCR hoặc đo kích thước token thật.

## Còn mở

N1–N3 đã xác nhận ở mức nguyên tắc. Ngày 30/12/2026 đối chiếu tiếp thư mục, thẻ, giới hạn byte, thời gian trễ khi thu hồi quyền, lưu bằng chứng Wiki và khóa chống trùng. Cần thiết kế migration phiên bản, đo token và thống nhất cơ chế tìm Wiki với Hải Đăng.
