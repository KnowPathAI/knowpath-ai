# Hỏi đáp và nền tảng AI

Nguyên · [S1.04 · SCRUM-317](https://bro73.atlassian.net/browse/SCRUM-317) do Minh duyệt · [S1.05 · SCRUM-318](https://bro73.atlassian.net/browse/SCRUM-318) do Khoa duyệt · [Kế hoạch](README.md)

Đối chiếu đủ mục **Việc cần làm** của [phần A](https://bro73.atlassian.net/browse/SCRUM-317) và [phần B](https://bro73.atlassian.net/browse/SCRUM-318). Các gợi ý dưới đây chỉ là điểm bắt đầu.

## Phần A — Phân tích module

Ghi rõ người dùng, mục tiêu, chức năng trong phạm vi và ngoài phạm vi. Tách từng chức năng nếu một module có nhiều luồng.

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| chat | Câu hỏi, lịch sử, phạm vi nguồn | Câu trả lời kèm trích dẫn hoặc thông báo thiếu bằng chứng | Minh trả đoạn liên quan, Đăng nhận nội dung đưa vào Wiki |
| mcp | Token, quyền và yêu cầu công cụ | Kết quả thao tác hoặc lỗi quyền | Tuấn xác nhận quyền, Đăng quản lý phiên bản Wiki |
| llm-gateway | Yêu cầu chat, embedding hoặc rerank | Kết quả theo model hoặc lỗi chuẩn hóa | Các module AI dùng chung, đối chiếu SCRUM-304 |
| admin | Cấu hình provider, hạn mức, sự kiện | Chính sách hiệu lực và nhật ký quản trị | Tuấn xác nhận vai trò hệ thống |

### Dữ liệu và quyền theo chức năng

Mỗi chức năng có một dòng. Dùng dữ liệu giả định có thể theo dõi từ đầu vào đến đầu ra, ghi rõ ai được phép thực hiện và nơi kiểm tra quyền.

| Module / chức năng | Dữ liệu mẫu đầu vào | Đầu ra dự kiến | Điều kiện truy cập và nơi kiểm tra | Khi bị từ chối |
|---|---|---|---|---|
| … | … | … | … | … |

### Tình huống cần phân tích

Lập bảng quyền và cách thu hồi token MCP. Ghi ai quản lý provider, quota và audit. Phân biệt cách xử lý khóa người dùng khi gọi đồng bộ với job nền không mang khóa người dùng.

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

## Minh chứng nghiên cứu

### Phần A — Sơ đồ và xác nhận phụ thuộc

Tự vẽ sơ đồ trong Markdown hoặc nhúng hình. Đánh dấu dữ liệu đi qua từng module, bên kiểm quyền, luồng thành công và một nhánh lỗi. Có thể dẫn tới sơ đồ đã viết ở phần A.

| Dữ liệu trao đổi | Bên gửi → bên nhận | Người xác nhận và ngày | Điểm đã thống nhất hoặc còn vướng |
|---|---|---|---|
| … | … | … | … |

#### Bất đồng cần xử lý

Nếu chưa thống nhất, ghi cả hai đề xuất cho từng vấn đề. Nếu đã thống nhất hết, ghi “Không còn bất đồng” và dẫn tới xác nhận ở bảng trên.

| Phụ thuộc và vấn đề | Đề xuất 1 | Đề xuất 2 | Người quyết định | Hạn xử lý | Kết quả hoặc trạng thái |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

### Phần B — Mô phỏng thủ công

Dùng một câu hỏi và hai đoạn nguồn có mã định danh. Viết context, prompt, câu trả lời và gắn từng nhận định với trích dẫn. Bỏ đoạn chứa bằng chứng chính rồi mô phỏng câu trả lời mới.

**Ghi rõ “Mô phỏng — chưa kiểm chứng thực nghiệm”** bên cạnh kết quả giả định. Không cần viết code. Người đọc phải có thể lần theo dữ liệu để kiểm tra lập luận.

| Bước | Đầu vào cụ thể | Quy tắc hoặc phép tính | Đầu ra dự kiến | Giải thích |
|---|---|---|---|---|
| 1 | … | … | … | … |
| 2 | … | … | … | … |
| Ca lỗi hoặc thay đổi đầu vào | … | … | … | … |

Giải thích công nghệ và thuật toán bằng lời của mình. Dùng cùng tình huống để so sánh ít nhất hai phương án cho mỗi quyết định chính. Nêu lý do chọn cho KnowPath AI, đánh đổi, rủi ro và cách xử lý. Dẫn link tài liệu chính thức hoặc bài báo cho từng nhận định kỹ thuật quan trọng.

## Bảo vệ cuối sprint

Mỗi người có **15 phút** gồm 5 phút trình bày module, 5 phút giải thích thuật toán qua ví dụ và 5 phút trả lời phản biện. Dùng sơ đồ và dữ liệu để giải thích, tránh đọc nguyên văn báo cáo.

### Câu hỏi gợi ý

1. Khi nào chọn RAG thay vì fine-tuning?
2. Làm sao phát hiện câu trả lời có citation nhưng nguồn không hỗ trợ nhận định?
3. Khi nào cần agent thay vì một lượt truy xuất và trả lời?

### Biên bản phản biện

Ngày bảo vệ · Người đánh giá · Link Jira · Phiên bản tài liệu

| Câu hỏi thực tế | Tóm tắt câu trả lời | Nhận xét của reviewer | Việc cần bổ sung và hạn |
|---|---|---|---|
| … | … | … | … |

### Phiếu chấm

| Tiêu chí | Tối đa | Điểm đạt | Minh chứng hoặc nhận xét |
|---|---:|---:|---|
| Nghiệp vụ, đầu vào, đầu ra và phụ thuộc | 15 | | |
| Hiểu công nghệ và thuật toán | 25 | | |
| So sánh và lựa chọn giải pháp | 15 | | |
| Mô phỏng bằng dữ liệu cụ thể | 15 | | |
| Sơ đồ và luồng xử lý | 10 | | |
| Trả lời phản biện | 15 | | |
| Nguồn tham khảo | 5 | | |
| **Tổng** | **100** | | |

**Kết luận của reviewer** — … / 100 · Giải thích được nguyên lý cốt lõi: … · Kết quả: …

- Từ 80 điểm và giải thích được nguyên lý cốt lõi — Đạt.
- 65–79 điểm — Bổ sung tài liệu và giải trình lại.
- Dưới 65 điểm — Nghiên cứu lại.
- Dù đạt từ 80 điểm, nếu chưa giải thích được nguyên lý cốt lõi thì chưa duyệt. Ghi rõ nội dung cần giải trình lại.

### Checklist Evidence trên Jira

- [ ] Gắn link đúng phần Markdown và phiên bản cần duyệt, điền Reviewer.
- [ ] Phần A có sơ đồ và xác nhận phụ thuộc.
- [ ] Phần B có ví dụ mô phỏng với dữ liệu cụ thể và ca lỗi.
- [ ] Nguồn tham khảo truy cập được và gắn với nhận định tương ứng.
- [ ] Sau buổi bảo vệ, cập nhật biên bản phản biện, điểm và kết luận.
- [ ] Ghi các vấn đề còn mở, người xử lý và hạn, hoặc xác nhận không còn vấn đề.
