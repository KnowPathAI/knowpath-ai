# Wiki và đồ thị tri thức

Hải Đăng · [S1.06 · SCRUM-319](https://bro73.atlassian.net/browse/SCRUM-319) do Minh duyệt · [S1.07 · SCRUM-320](https://bro73.atlassian.net/browse/SCRUM-320) do Nguyên duyệt · [Kế hoạch](README.md)

Bảng dưới là gợi ý để đối chiếu, chưa phải đặc tả đã duyệt.

## Phần A — Phân tích module

Ghi rõ người dùng, mục tiêu, chức năng trong phạm vi và ngoài phạm vi. Tách từng chức năng nếu một module có nhiều luồng.

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| wiki | Đoạn nguồn, bản sửa và liên kết hiện có | Trang Wiki, revision, trích dẫn, đồ thị và cảnh báo lint | Minh cung cấp nguồn, Nguyên cung cấp gateway, Khoa và Tuấn dùng trang đã duyệt |

### Tình huống cần phân tích

Mô tả khi nguồn thay đổi sau khi người dùng đã sửa Wiki. Đề xuất cách giữ bản sửa, phát hiện liên kết hỏng và cho phép quay lại phiên bản trước. Liệt kê component giao diện chung cần phối hợp.

Bổ sung một ví dụ dữ liệu cụ thể, sơ đồ luồng thành công, một ca lỗi và bên chịu trách nhiệm xử lý. Với mỗi phụ thuộc, ghi người xác nhận và điểm còn bất đồng.

## Phần B — Nghiên cứu và đề xuất

So sánh sinh lại toàn trang với cập nhật từng phần, lưu cạnh bằng PostgreSQL với cơ sở dữ liệu đồ thị. Nêu cách đo độ đúng của liên kết và tỷ lệ cảnh báo lint sai.

| Quyết định | Phương án A | Phương án B | Tiêu chí so sánh | Lựa chọn và lý do | Hạn chế |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Mô tả nguyên lý thuật toán bằng một ví dụ, cách tích hợp với kiến trúc hiện có, rủi ro và phương án dự phòng. Ghi dữ liệu cần dùng, chỉ số và cách đánh giá. Tách kết quả đã kiểm chứng khỏi giả thuyết.

### Nguồn và câu hỏi mở

- Tài liệu gốc, đường dẫn và nhận định được hỗ trợ — …
- Câu hỏi cần chốt, người trả lời và hạn phản hồi — …
