# S12 · Quyết định đã chọn và lý do

**Trạng thái** Đề xuất để Minh duyệt bảng S03 và Nguyên review ranh giới service. **Phụ trách** Khoa.

| Quyết định đề xuất | Phương án đã xem xét | Lý do và đánh đổi |
|---|---|---|
| Spring Boot ghi memory trong PostgreSQL. Worker Python tính consolidation và chấm Feynman, rồi gửi kết quả qua RabbitMQ. | Gọi đồng bộ và lưu ngay trong request. | Khớp HLD, xử lý được tác vụ chậm. Core phải dựng ngữ cảnh cho job và lọc kết quả cũ. |
| Giữ `evidence_id` của V5 và bổ sung bảng nối cho các event còn lại. | Lưu tất cả bằng chứng trong bảng nối. | FK sẵn có bảo đảm một event cùng scope. Core phải gộp hai nguồn khi đọc và kiểm tra chúng cùng trang, tiêu chí. |
| Tạo fact sau hai lượt liên tiếp cùng lỗi hoặc thiếu. Giải quyết sau hai lượt đúng. | Cập nhật ngay từ một lượt sai hoặc thiếu. | Hai lượt giảm ảnh hưởng của một lần trả lời nhầm, nhưng phát hiện muộn hơn. Kiểm tra trên 30 fact theo F31. |
| Dùng `page_mastery`, tính từ tối đa năm lượt quiz gần nhất. | Tính trung bình toàn bộ lịch sử quiz. | Điểm phản ánh bài làm gần đây. Giao diện hiển thị cỡ mẫu khi dữ liệu còn ít. |
| Dùng override, khóa chống trùng, phiên bản input và reset epoch. | Tính lại toàn bộ sau mỗi lần sửa hoặc xóa. | Coach loại được fact cũ ngay. Core phải kiểm tra phiên bản trước khi nhận kết quả mới. |
| Chấm từng ý theo rubric và revision wiki, xác thực phản hồi trước khi ghi event. | Phản hồi tự do theo cả bài. | Learner kiểm tra được từng ý đúng, thiếu, sai. Cần chuẩn bị rubric và lưu ID đoạn dẫn. |
| Dùng Qwen3-8B Q4_K_M khi chạy local. | Qwen3-4B Q4_K_M. | 8B khớp 9/9 nhãn và 4B khớp 8/9 trên ba bài. 8B có tệp model lớn hơn. S10 cần eval rộng hơn cùng số liệu độ trễ và chi phí. |

**Chuyển S03.** Minh chốt cách giữ bằng chứng chính, bảng nối bổ sung, tái sử dụng `page_mastery` và thời điểm cập nhật migration V5. Nguyên review hợp đồng RabbitMQ với HLD/K1.4 và baseline model với S10. [PR S03 đang review](https://github.com/KnowPathAI/knowpath-ai/pull/24)

[Báo cáo và bảng đề xuất](./memory-feynman.md#3-ba-lớp-memory-và-bảng-đề-xuất-cho-s03) · [Cách chạy spike](../../spikes/memory/README.md)
