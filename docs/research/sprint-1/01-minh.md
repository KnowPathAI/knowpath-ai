# Nguồn tài liệu và truy xuất

Minh · [S1.02 · SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315) do Nguyên duyệt · [S1.03 · SCRUM-316](https://bro73.atlassian.net/browse/SCRUM-316) do Hải Đăng duyệt · [Kế hoạch](README.md)

Bảng dưới là gợi ý để đối chiếu, chưa phải đặc tả đã duyệt.

## Phần A — Phân tích module

Ghi rõ người dùng, mục tiêu, chức năng trong phạm vi và ngoài phạm vi. Tách từng chức năng nếu một module có nhiều luồng.

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| source | File, workspace, thẻ | Mã nguồn và trạng thái | Tuấn xác nhận quyền và thư mục |
| job | Mã nguồn và yêu cầu xử lý | Mã job, tiến độ, kết quả hoặc lỗi | Nguyên đối chiếu RabbitMQ, Khoa nhận thông báo |
| ingestion | Job và vị trí file | Đoạn văn có vị trí gốc và vector | Nguyên cung cấp gateway, Đăng cần vị trí để trích dẫn |
| retrieval | Truy vấn và tập nguồn được phép | Đoạn liên quan, điểm và vị trí gốc | Nguyên dùng cho chat, Tuấn xác định quyền |

### Tình huống cần phân tích

Theo dấu một đoạn văn từ lúc tải file đến khi xuất hiện trong câu trả lời. Nếu cùng job được gửi hai lần, làm sao tránh nhân đôi dữ liệu?

Bổ sung một ví dụ dữ liệu cụ thể, sơ đồ luồng thành công, một ca lỗi và bên chịu trách nhiệm xử lý. Với mỗi phụ thuộc, ghi người xác nhận và điểm còn bất đồng.

## Phần B — Nghiên cứu và đề xuất

So sánh cách chia đoạn cố định và theo cấu trúc. Đối chiếu BM25, tìm kiếm vector và kết hợp cả hai trên cùng bộ câu hỏi tiếng Việt. Đề xuất đo Recall@K, độ trễ và chi phí lập chỉ mục.

| Quyết định | Phương án A | Phương án B | Tiêu chí so sánh | Lựa chọn và lý do | Hạn chế |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Mô tả nguyên lý thuật toán bằng một ví dụ, cách tích hợp với kiến trúc hiện có, rủi ro và phương án dự phòng. Ghi dữ liệu cần dùng, chỉ số và cách đánh giá. Tách kết quả đã kiểm chứng khỏi giả thuyết.

### Nguồn và câu hỏi mở

- Tài liệu gốc, đường dẫn và nhận định được hỗ trợ — …
- Câu hỏi cần chốt, người trả lời và hạn phản hồi — …
