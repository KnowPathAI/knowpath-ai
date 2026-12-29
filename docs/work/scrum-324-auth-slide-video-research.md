# SCRUM-324 · Nghiên cứu xác thực, phân quyền và tạo slide, video

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-324](https://bro73.atlassian.net/browse/SCRUM-324) |
| Người làm docs | Nguyễn Hữu Minh Tuấn |
| Người review | Hải Đăng |
| Version hiện tại | 1 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 28/12/2026 | Nguyễn Hữu Minh Tuấn | So sánh phương án, mô phỏng và câu hỏi phản biện |

## Câu hỏi

KnowPath nên quản lý phiên, phân quyền, tạo PPTX, đọc lời thoại, làm phụ đề và ghép video bằng cách nào? Cần chốt trước khi viết LLD cho auth, workspace và generation.

## Phương án đã thử

So sánh theo tài liệu chính thức trong [bảng tóm tắt](../research/sprint-1/05-tuan.md#tóm-tắt-lựa-chọn). Phần slide và video kế thừa số đo của [spike SCRUM-305](../../spikes/slide-video/bench.md). Chưa chạy thử Azure và các model đọc mã nguồn mở.

## Kết luận và số liệu

- Số đo ở spike: 19,68 s cho video 10 slide, chưa gồm thời gian LLM. Lệch hình và tiếng tối đa 0,032 s.
- [Mô phỏng thủ công](../research/sprint-1/05-tuan.md#phần-b--mô-phỏng-thủ-công) theo một trang Wiki đến phụ đề và thử thu hồi quyền trước khi tải. Dữ liệu là giả định.
- Đã mở lại toàn bộ link nguồn và tính lại các số trong mô phỏng.

## Đề xuất

Các lựa chọn, phương án dự phòng và điều kiện xem lại nằm ở [phần B](../research/sprint-1/05-tuan.md#phần-b--nghiên-cứu-và-đề-xuất). Còn mở:

- Nguyên chưa chốt model đọc tiếng Việt (N2).
- Chưa nghe thử giọng, chưa rõ giá Azure sau mức miễn phí, giấy phép Piper và bản build FFmpeg.
- Biên bản phản biện và điểm điền sau buổi bảo vệ.
