# Nguồn tài liệu và truy xuất

Minh · [S1.02 · SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315) do Nguyên duyệt · [S1.03 · SCRUM-316](https://bro73.atlassian.net/browse/SCRUM-316) do Hải Đăng duyệt · [Kế hoạch](README.md)

Đối chiếu đủ mục **Việc cần làm** của [phần A](https://bro73.atlassian.net/browse/SCRUM-315) và [phần B](https://bro73.atlassian.net/browse/SCRUM-316). Các gợi ý dưới đây chỉ là điểm bắt đầu.

## Phần A — Phân tích module

Ghi rõ người dùng, mục tiêu, chức năng trong phạm vi và ngoài phạm vi. Tách từng chức năng nếu một module có nhiều luồng.

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| source | File, workspace, thẻ | Mã nguồn và trạng thái | Tuấn xác nhận quyền và thư mục |
| job | Mã nguồn và yêu cầu xử lý | Mã job, tiến độ, kết quả hoặc lỗi | Nguyên đối chiếu RabbitMQ, Khoa nhận thông báo |
| ingestion | Job và vị trí file | Đoạn văn có vị trí gốc và vector | Nguyên cung cấp gateway, Đăng cần vị trí để trích dẫn |
| retrieval | Truy vấn và tập nguồn được phép | Đoạn liên quan, điểm và vị trí gốc | Nguyên dùng cho chat, Tuấn xác định quyền |

### Dữ liệu và quyền theo chức năng

Mỗi chức năng có một dòng. Dùng dữ liệu giả định có thể theo dõi từ đầu vào đến đầu ra, ghi rõ ai được phép thực hiện và nơi kiểm tra quyền.

| Module / chức năng | Dữ liệu mẫu đầu vào | Đầu ra dự kiến | Điều kiện truy cập và nơi kiểm tra | Khi bị từ chối |
|---|---|---|---|---|
| … | … | … | … | … |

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

Chọn một tài liệu ngắn và một câu hỏi. Chia đoạn, đánh dấu vị trí gốc, minh họa embedding bằng vector giả định và xếp hạng các đoạn theo điểm. Chỉ ra đoạn được gửi cho Chat. Thử lại khi nguồn đã bị xóa.

**Ghi rõ “Mô phỏng — chưa kiểm chứng thực nghiệm”** bên cạnh kết quả giả định. Không cần viết code. Người đọc phải có thể lần theo dữ liệu để kiểm tra lập luận.

| Bước | Đầu vào cụ thể | Quy tắc hoặc phép tính | Đầu ra dự kiến | Giải thích |
|---|---|---|---|---|
| 1 | … | … | … | … |
| 2 | … | … | … | … |
| Ca lỗi hoặc thay đổi đầu vào | … | … | … | … |

Đối chiếu [yêu cầu về lập luận và nguồn tham khảo](00-mau.md#phần-b--mô-phỏng-thủ-công) trước khi gửi.

## Bảo vệ cuối sprint

**Hải Đăng (reviewer B) chấm toàn bộ 100 điểm** theo [quy trình bảo vệ](00-mau.md#bảo-vệ-cuối-sprint). Nguyên (reviewer A) duyệt phần A và để lại nhận xét trên PR để Hải Đăng đối chiếu.

### Câu hỏi gợi ý

1. Kích thước đoạn ảnh hưởng thế nào đến câu trả lời?
2. Khi nào tìm kiếm vector bỏ sót kết quả mà BM25 tìm được?
3. Khi xóa tài liệu, làm sao để kết quả tìm kiếm không trả lại đoạn cũ?

### Biên bản phản biện

Ngày bảo vệ · Người chấm — Hải Đăng · Link Jira · Phiên bản tài liệu

| Câu hỏi thực tế | Tóm tắt câu trả lời | Nhận xét của reviewer | Việc cần bổ sung và hạn |
|---|---|---|---|
| … | … | … | … |

### Kết quả bảo vệ

- Nhận xét của reviewer A (link PR) — …
- Dán [phiếu chấm chung](00-mau.md#phiếu-chấm) đã điền điểm và minh chứng vào đây sau buổi bảo vệ.
- Giải thích được nguyên lý cốt lõi — …
- Kết luận của reviewer B và hạn bổ sung nếu có — …

Cập nhật [minh chứng trên Jira](00-mau.md#checklist-evidence-trên-jira) cho từng phần.
