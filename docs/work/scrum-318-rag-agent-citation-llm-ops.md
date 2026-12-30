# SCRUM-318 · Nghiên cứu RAG, Agent, trích dẫn và vận hành LLM

| Thông tin        | Nội dung                                          |
| ---------------- | ------------------------------------------------- |
| Task             | [SCRUM-318](https://bro73.atlassian.net/browse/SCRUM-318) |
| Người làm docs   | Từ Phúc Nguyên                                    |
| Người review     | Phạm Đăng Khoa                                    |
| Version hiện tại | 2                                                 |

| Version | Ngày       | Người làm docs | Thay đổi |
| ------- | ---------- | -------------- | -------- |
| 1       | 2026-12-29 | Từ Phúc Nguyên | Bản đầu |
| 2       | 2026-12-30 | Từ Phúc Nguyên | Theo review: thêm MCP `ask`, giới hạn thời gian và token, xử lý trích dẫn, độ đầy đủ và cách so hai phương án |

## Câu hỏi

Chat hỏi đáp có trích dẫn nên tìm, trả lời, kiểm trích dẫn, giới hạn chi phí và đánh giá thế nào; client MCP gọi `ask` đi qua đâu. Cần trả lời trước khi thiết kế chi tiết.

## Phương án đã thử

11 quyết định, mỗi quyết định so hai phương án trên giấy, kèm một mô phỏng thủ công (tìm đủ ngay, lượt đầu trượt, nguồn thiếu, mã trích dẫn bịa và dẫn sai). Chưa có code, prototype hay lời gọi model.

## Kết luận và số liệu

Chi tiết ở [phần B và mô phỏng B](../research/sprint-1/02-nguyen.md#phần-b--nghiên-cứu-và-đề-xuất). Số token là ví dụ giả định; **chưa có số đo thực nghiệm**. Nguồn tham khảo ghi trong phần B.

## Đề xuất

Tìm một lượt, thiếu bằng chứng thì tìm tiếp tối đa 3 lượt; chỉ kiểm mã trích dẫn lúc chạy, chất lượng đo ngoài giờ. Xem lại nếu đo thấy lượt tìm thêm hiếm khi có ích hoặc tỷ lệ dẫn sai cao. Mọi lựa chọn chờ duyệt.

## Còn mở

- Câu hỏi cần chốt ở mục "Nguồn và câu hỏi mở" của phần B.
- Bảo vệ cuối sprint, biên bản và điểm: chưa diễn ra.
