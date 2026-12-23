# Tài khoản, workspace và tạo nội dung

Tuấn · [S1.10 · SCRUM-323](https://bro73.atlassian.net/browse/SCRUM-323) do Minh duyệt · [S1.11 · SCRUM-324](https://bro73.atlassian.net/browse/SCRUM-324) do Hải Đăng duyệt · [Kế hoạch](README.md)

Đối chiếu đủ mục **Việc cần làm** của [phần A](https://bro73.atlassian.net/browse/SCRUM-323) và [phần B](https://bro73.atlassian.net/browse/SCRUM-324). Các gợi ý dưới đây chỉ là điểm bắt đầu.

## Phần A — Phân tích module

Ghi rõ người dùng, mục tiêu, chức năng trong phạm vi và ngoài phạm vi. Tách từng chức năng nếu một module có nhiều luồng.

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| auth | Thông tin đăng nhập hoặc xác minh | Danh tính, phiên hoặc lỗi xác thực | Nguyên đối chiếu cơ chế xác thực dùng chung |
| workspace | Danh tính, thành viên và hành động | Quyết định quyền, thư mục, thẻ, bản công khai | Minh và Đăng đối chiếu quyền nguồn và Wiki. Khoa xác nhận thông báo lời mời vào workspace |
| generation | Nguồn được phép, mục tiêu và cấu hình | Slide, video, tham chiếu và trạng thái tạo file | Minh quản lý job, Đăng cung cấp Wiki, Nguyên cung cấp gateway. Khoa xác nhận thông báo hoàn thành job |

### Dữ liệu và quyền theo chức năng

Mỗi chức năng có một dòng. Dùng dữ liệu giả định có thể theo dõi từ đầu vào đến đầu ra, ghi rõ ai được phép thực hiện và nơi kiểm tra quyền.

| Module / chức năng | Dữ liệu mẫu đầu vào | Đầu ra dự kiến | Điều kiện truy cập và nơi kiểm tra | Khi bị từ chối |
|---|---|---|---|---|
| … | … | … | … | … |

### Tình huống cần phân tích

Mô tả luồng thành viên tạo slide từ Wiki. Nếu quyền bị thu hồi trong lúc tạo video, ai kiểm tra lại trước khi tải file?

Bổ sung một ví dụ dữ liệu cụ thể, sơ đồ luồng thành công, một ca lỗi và bên chịu trách nhiệm xử lý. Với mỗi phụ thuộc, ghi người xác nhận và điểm còn bất đồng.

## Phần B — Nghiên cứu và đề xuất

Kế thừa [nghiên cứu slide và video của SCRUM-305](../slide-video.md). So sánh cơ chế quản lý phiên và phân quyền. Đối chiếu phương án tạo PPTX, tổng hợp giọng nói, phụ đề và ghép video theo chất lượng, chi phí và thời gian xử lý.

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

Lập bảng quyền cho hai thành viên cùng workspace. Chọn một tài liệu, mô phỏng kiểm quyền, lập outline, viết nội dung một slide, lời thoại và mốc thời gian video. Thử thu hồi quyền trước khi tải video.

**Ghi rõ “Mô phỏng — chưa kiểm chứng thực nghiệm”** bên cạnh kết quả giả định. Không cần viết code. Người đọc phải có thể lần theo dữ liệu để kiểm tra lập luận.

| Bước | Đầu vào cụ thể | Quy tắc hoặc phép tính | Đầu ra dự kiến | Giải thích |
|---|---|---|---|---|
| 1 | … | … | … | … |
| 2 | … | … | … | … |
| Ca lỗi hoặc thay đổi đầu vào | … | … | … | … |

Đối chiếu [yêu cầu về lập luận và nguồn tham khảo](00-mau.md#phần-b--mô-phỏng-thủ-công) trước khi gửi.

## Bảo vệ cuối sprint

**Hải Đăng (reviewer B) chấm toàn bộ 100 điểm** theo [quy trình bảo vệ](00-mau.md#bảo-vệ-cuối-sprint). Minh (reviewer A) duyệt phần A và để lại nhận xét trên PR để Hải Đăng đối chiếu.

### Câu hỏi gợi ý

1. Khi nào chọn phiên lưu phía máy chủ hoặc token JWT?
2. Ở bước nào cần kiểm tra quyền để ngăn truy cập chéo workspace?
3. Nếu lời thoại dài hơn thời lượng slide, bạn điều chỉnh âm thanh, hình và phụ đề thế nào?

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
