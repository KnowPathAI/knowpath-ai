# Học tập thích ứng và hồ sơ người học

Khoa · [S1.08 · SCRUM-321](https://bro73.atlassian.net/browse/SCRUM-321) do Nguyên duyệt · [S1.09 · SCRUM-322](https://bro73.atlassian.net/browse/SCRUM-322) do Tuấn duyệt · [Kế hoạch](README.md)

Bảng dưới là gợi ý để đối chiếu, chưa phải đặc tả đã duyệt.

## Phần A — Phân tích module

Ghi rõ người dùng, mục tiêu, chức năng trong phạm vi và ngoài phạm vi. Tách từng chức năng nếu một module có nhiều luồng.

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| learning | Trang Wiki, mục tiêu học, câu trả lời | Quiz, flashcard, nhận xét Feynman, lịch ôn và lộ trình | Đăng cung cấp Wiki, Nguyên cung cấp gateway |
| learner-memory | Sự kiện học và kết quả đã chấm | Hồ sơ có bằng chứng, mức thành thạo | Tuấn xác nhận phạm vi dữ liệu cá nhân |
| notification | Lịch đến hạn, lời mời hoặc sự kiện job | Thông báo đúng người, trạng thái đã đọc | Minh và Tuấn xác nhận sự kiện đầu vào |

### Tình huống cần phân tích

Theo dấu một lần trả lời sai đến lịch ôn tiếp theo. Xác định dữ liệu nào được ghi vào hồ sơ, cách sửa suy luận sai và cách tránh nhắc trùng.

Bổ sung một ví dụ dữ liệu cụ thể, sơ đồ luồng thành công, một ca lỗi và bên chịu trách nhiệm xử lý. Với mỗi phụ thuộc, ghi người xác nhận và điểm còn bất đồng.

## Phần B — Nghiên cứu và đề xuất

Kế thừa SCRUM-306. So sánh FSRS và SM-2, cách chấm Feynman theo tiêu chí, cập nhật mức thành thạo và lập lịch thông báo. Đề xuất cách đo khả năng ghi nhớ.

| Quyết định | Phương án A | Phương án B | Tiêu chí so sánh | Lựa chọn và lý do | Hạn chế |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Mô tả nguyên lý thuật toán bằng một ví dụ, cách tích hợp với kiến trúc hiện có, rủi ro và phương án dự phòng. Ghi dữ liệu cần dùng, chỉ số và cách đánh giá. Tách kết quả đã kiểm chứng khỏi giả thuyết.

### Nguồn và câu hỏi mở

- Tài liệu gốc, đường dẫn và nhận định được hỗ trợ — …
- Câu hỏi cần chốt, người trả lời và hạn phản hồi — …
