# Luồng mock Study Space

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-310](https://bro73.atlassian.net/browse/SCRUM-310) |
| Người làm | Phạm Đăng Khoa |
| Reviewer | Hải Đăng, Từ Phúc Nguyên |

## Màn hình

| Route | Tương tác |
|---|---|
| /study | Tiến độ lộ trình, số thẻ ôn, điểm quiz tốt nhất, mức thành thạo và lịch sử trong phiên |
| /study/roadmap | Chọn một trong hai lộ trình Machine Learning, xem bước khóa và mở |
| /study/quiz | Năm câu trắc nghiệm, xem lại câu trả lời và nguồn |
| /study/flashcards | Lật thẻ, chọn Again, Hard, Good, Easy |
| /study/feynman | Nhập giải thích, dùng bài mẫu để xem phản hồi đúng, thiếu, sai |
| /study/memory | Xem ba lớp memory, mở bằng chứng, sửa và xác nhận xóa |

## Luồng nghiệm thu

Chọn Model generalization → Start quiz → trả lời ít nhất 4/5 câu đúng → Back to roadmap. Bước Overfitting hoàn thành, Regularization mở. Điểm dưới 80% giữ bước kế tiếp khóa. Mở trực tiếp URL quiz của bước khóa cũng bị chặn. Điểm tốt nhất được giữ khi luyện lại.

Nguồn mở trong dialog với nội dung mẫu tương ứng, độc lập với trang Wiki đang phát triển. Mọi trạng thái học tồn tại trong provider của Study Space, giữ qua điều hướng giữa sáu màn hình và reset khi reload hoặc rời Study Space.

## Trạng thái kiểm tra

Thêm `?state=loading`, `?state=empty`, `?state=error` vào từng route. Retry bỏ riêng tham số state. Có thể kết hợp với `topic=regularization` để kiểm tra khóa.

## Quy tắc bản mock

- Người dùng chốt sáu màn hình, dữ liệu Machine Learning và quiz chỉ trắc nghiệm.
- Flashcard Again giữ thẻ trong hàng đợi, các mức còn lại hoàn tất lượt ôn. Lịch FSRS sẽ được nối khi triển khai F28.
- Feynman hiển thị phản hồi cố định cho bài mẫu, có ghi rõ trên giao diện. Bài tùy ý được nhập nhưng chưa chấm.
- Khi mở phản hồi, bài mẫu được hiển thị ngay trước các nhận xét. Bản nháp người học giữ nguyên trong màn hình, tránh nhầm phản hồi mẫu là kết quả chấm bài riêng.
- Memory sửa nội dung và đánh dấu người học chỉnh. Xóa event loại cả mục dẫn xuất tham chiếu event đó.
- Dashboard tính từ tiến độ thật trong phiên mock. Mức thành thạo là trung bình tối đa năm lượt quiz gần nhất của mỗi chủ đề, có số lượt mẫu và trạng thái chưa có dữ liệu. Lịch sử giữ từng lượt quiz và rating flashcard kèm giờ thực hiện. Điểm tốt nhất dùng riêng cho điều kiện mở khóa.
- Chưa có lịch sử nhiều ngày hoặc learning overlay.

## Kiểm tra

Chạy `npm run test:ui -- tests/ui/study.spec.ts` để kiểm tra ngưỡng quiz và sửa/xóa memory. Dùng `npm run dev` để xem sáu route và các trạng thái.
