# Hỏi đáp và nền tảng AI

Nguyên · [S1.04 · SCRUM-317](https://bro73.atlassian.net/browse/SCRUM-317) do Minh duyệt · [S1.05 · SCRUM-318](https://bro73.atlassian.net/browse/SCRUM-318) do Khoa duyệt · [Kế hoạch](README.md)

Bảng dưới là gợi ý để đối chiếu, chưa phải đặc tả đã duyệt.

## Phần A — Phân tích module

Ghi rõ người dùng, mục tiêu, chức năng trong phạm vi và ngoài phạm vi. Tách từng chức năng nếu một module có nhiều luồng.

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| chat | Câu hỏi, lịch sử, phạm vi nguồn | Câu trả lời kèm trích dẫn hoặc thông báo thiếu bằng chứng | Minh trả đoạn liên quan, Đăng nhận nội dung đưa vào Wiki |
| mcp | Token, quyền và yêu cầu công cụ | Kết quả thao tác hoặc lỗi quyền | Tuấn xác nhận quyền, Đăng quản lý phiên bản Wiki |
| llm-gateway | Yêu cầu chat, embedding hoặc rerank | Kết quả theo model hoặc lỗi chuẩn hóa | Các module AI dùng chung, đối chiếu SCRUM-304 |
| admin | Cấu hình provider, hạn mức, sự kiện | Chính sách hiệu lực và nhật ký quản trị | Tuấn xác nhận vai trò hệ thống |

### Tình huống cần phân tích

Mô tả một câu hỏi có nguồn và một câu không đủ bằng chứng. Chỉ rõ nơi kiểm quyền, chọn công cụ, kiểm quota, lưu hội thoại và trả trích dẫn.

Bổ sung một ví dụ dữ liệu cụ thể, sơ đồ luồng thành công, một ca lỗi và bên chịu trách nhiệm xử lý. Với mỗi phụ thuộc, ghi người xác nhận và điểm còn bất đồng.

## Phần B — Nghiên cứu và đề xuất

So sánh RAG trực tiếp với quy trình dùng agent, cách truyền phản hồi và kiểm chứng trích dẫn. Nêu cách giới hạn chi phí, xử lý timeout và đo tỷ lệ câu trả lời có bằng chứng.

| Quyết định | Phương án A | Phương án B | Tiêu chí so sánh | Lựa chọn và lý do | Hạn chế |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Mô tả nguyên lý thuật toán bằng một ví dụ, cách tích hợp với kiến trúc hiện có, rủi ro và phương án dự phòng. Ghi dữ liệu cần dùng, chỉ số và cách đánh giá. Tách kết quả đã kiểm chứng khỏi giả thuyết.

### Nguồn và câu hỏi mở

- Tài liệu gốc, đường dẫn và nhận định được hỗ trợ — …
- Câu hỏi cần chốt, người trả lời và hạn phản hồi — …
