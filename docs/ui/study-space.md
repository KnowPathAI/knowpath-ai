# Luồng mock Study Space

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-310](https://bro73.atlassian.net/browse/SCRUM-310) |
| Người làm | Phạm Đăng Khoa; khung thư viện ban đầu của Từ Phúc Nguyên |
| Reviewer | Hải Đăng, Từ Phúc Nguyên |

## Màn hình

Study Space dùng menu Home và Learning paths. Menu ẩn khi làm bài để dành vùng đọc. Giao diện dùng component và token S05, chữ tiếng Anh, hỗ trợ theme sáng/tối. Memory tạm gỡ đến khi nghiệp vụ F31 được chốt, theo yêu cầu review ngày 2026-12-21.

| Route | Tương tác |
|---|---|
| `/study` | Home: tiếp tục path, Recent activity mở đúng bài, More paths, tuần học mẫu và thống kê |
| `/study/paths` | Danh sách path; tìm theo tên/nhóm/cấp độ, lọc All/In progress/Completed |
| `/study/paths/new` | Hai bước: tên/nhóm/mô tả/ảnh bìa → chọn trang wiki, cụm graph hoặc tài liệu → tạo thư viện |
| `/study/paths/:pathId/learn` | Thư viện mở, lọc Flashcards/Quiz/Feynman và tìm theo tên; nút New tạo bài mẫu từ nguồn |
| `…/learn?step=<topic>&mode=cards` | Lật thẻ, Previous/Next, Shuffle, xem nguồn, học lại; chuyển động theo thiết lập hệ điều hành |
| `…/learn?step=<topic>&mode=quiz` | Trắc nghiệm, đúng/sai, điền từ, ghép cặp; phản hồi ngay, xem kết quả và luyện riêng câu sai |
| `…/learn?step=<topic>&mode=explain` | Feynman dạng hội thoại, bản nháp và lịch sử trong phiên, phản hồi mẫu ngắn có nguồn |

`item=<id>` giữ tên và nguồn của bài tạo trong phiên, kể cả khi nguồn chứa chủ đề ngoài các chủ đề ban đầu của path. URL không hợp lệ quay về danh sách; các route Study cũ quay về Home.

Khi hoàn tất deck tạo thêm rồi chọn Continue to quiz, chủ đề vẫn được giữ dù URL không còn `item`. Chủ đề hợp lệ gồm chủ đề gốc và chủ đề của bài đã tạo trong chính path đó; quiz hiển thị đúng tên, câu hỏi và nguồn. Chủ đề của path khác không làm mở rộng phạm vi này. Quy tắc và ranh giới được ghi ở [module Learning](../specs/learning/README.md).

## Luồng nghiệm thu

Home → Resume → thư viện → chọn bất kỳ quiz → trả lời đủ năm câu → kết quả. Mọi bài luôn mở, không còn khóa/mở bước. Đạt từ 80% hoàn thành chủ đề; tiến độ path tính theo tỷ lệ chủ đề có điểm tốt nhất đạt ngưỡng. Thứ tự học tự chọn. Lần làm lại điểm thấp không xóa điểm tốt nhất hay trạng thái hoàn thành. Đã thử quiz nhưng chưa đạt vẫn là In progress.

Kết quả đưa điểm lên đầu vùng đọc và chuyển focus tới tiêu đề. Phân biệt điểm lần này với điểm tốt nhất; path hoàn thành có thông báo riêng. Mỗi câu có nhãn Correct/Incorrect bằng chữ và icon, đáp án đã chọn, đáp án đúng nếu sai, giải thích mở rộng và nguồn. Lọc All/Missed và luyện riêng câu sai; lượt luyện không đổi điểm của bài đầy đủ.

Quiz ghép cặp dùng ký hiệu A/B/C giống nhau ở hai phía và danh sách cặp đã chọn bên dưới. Chọn lại term để đổi cặp, chọn meaning đang dùng sẽ chuyển meaning sang term mới, Reset pairs làm lại; Check chỉ bật khi đủ cặp. Sau Check có nhận xét từng cặp. Giao diện dùng button thật, không bắt buộc kéo thả hoặc phân biệt chỉ bằng màu.

New path dùng React Hook Form + Zod: tên bắt buộc sau trim, tối đa 100 ký tự; nhóm tối đa 80, mô tả 400. Ảnh PNG/JPEG/WebP tối đa 5 MB, giải mã kiểm tra file thực và giới hạn 8192 px mỗi chiều; có preview, thay và bỏ ảnh. Chọn nguồn ít nhất một chủ đề trước khi tạo. Ảnh đã chọn được giữ trên thẻ của path trong phiên.

Tên và category được xuống dòng trong thẻ Learning paths, gồm chuỗi dài không có khoảng trắng nằm trong giới hạn form. Tên path cũng xuống dòng trong Home → More paths. Tên deck tạo thêm nằm trọn trong vùng học flashcard trước/sau Next, Shuffle, Finish và Study again. Kiểm tra hồi quy đo cả giới hạn của text so với card hoặc vùng học, vì `overflow-hidden` có thể che lỗi mà không tạo cuộn ngang toàn trang.

Feynman gom phản hồi vào một khối: số ý đúng của **bài mẫu**, bài mẫu có thể mở xem, Keep/Add/Revisit, một liên kết nguồn và nút luyện lại. Nội dung tùy ý không được chấm; mỗi phản hồi giữ đúng nhãn bài mẫu khi gửi thêm bản nháp. Không hiển thị chuỗi bước AI hay giả định điểm mẫu là điểm của người học. Chuỗi dài được xuống dòng, gồm tin nhắn và lịch sử.

## Dữ liệu và giới hạn

- Bốn path mẫu cho các trạng thái chưa học, đang học và hoàn thành. Tuần học là fixture được ghi rõ trên giao diện; số thẻ đã xem và trung bình **điểm tốt nhất** lấy từ session. Recent activity có ba mục mẫu và nhận thêm hoạt động mới.
- Nội dung Machine Learning cố định. Nút New mô phỏng tạo bài từ wiki/cụm/tài liệu; hiển thị đúng số câu/thẻ có trong fixture, không hứa sinh 10–20 nội dung rồi chỉ mở ba thẻ/năm câu. Nguồn nhiều chủ đề dùng chủ đề đầu tiên trong bản mock.
- Các bài cùng chủ đề trong một path dùng chung điểm tốt nhất. Flashcard tính số thẻ duy nhất đã xem; học lại không xóa thống kê đó. Chưa có FSRS hoặc chấm độ khó.
- Feynman chỉ có phản hồi mẫu theo chủ đề, chưa gọi model hay chấm bài tự do. Lịch sử chứa bản nháp, không phải kết quả đánh giá cá nhân.
- Trạng thái giữ trong provider khi điều hướng trong Study Space, reset khi reload hoặc rời Study Space. Chưa lưu dữ liệu/ảnh bìa lên server.
- Ảnh bìa mới tạo bằng imagegen theo yêu cầu chủ task, thay ảnh mạng tạm; nguồn và prompt ở [study-space-assets.md](study-space-assets.md).
- Flashcard không có nút Flip animation. Khi hệ điều hành không yêu cầu giảm chuyển động, thẻ xoay trong 0,7 giây; khi bật giảm chuyển động, thẻ đổi mặt ngay (`motion-reduce:transition-none`), không có ngoại lệ ép animation. Đây là hành vi chủ task chốt cho PR #37. Mặt sau không hiển thị chữ Back to question, vẫn bấm để lật về mặt trước và dùng bàn phím được.

## Trạng thái và kiểm tra

Thêm `?state=loading`, `?state=empty`, `?state=error` vào route, hoặc nối bằng `&` nếu đã có query. Retry bỏ riêng `state`, giữ thông tin bài đang học.

Từ `apps/web`: `npm test`, `npm run lint`, `npm run format:check`, `npm run build`, `npm run test:ui -- tests/ui/study.spec.ts tests/ui/layout.spec.ts`. Bộ trình duyệt kiểm tra năm viewport 320/390/768/1024/1366 px; layout toàn ứng dụng ở hai theme. Test hồi quy gồm đáp án đúng/sai, best score sau retake, hoàn thành path, ghép cặp/đổi cặp/reset, form và ảnh bìa, chuỗi dài Feynman, Memory hoãn và mọi chủ đề mở.

## Ảnh chụp

Ảnh production preview trong [study-space/](study-space/): 01–10 là desktop, 11–13 là mobile và dark, 14 là Home desktop dark, 15 là mặt sau flashcard. Ảnh 06 và 15 thể hiện giao diện không có nút animation và không có chữ Back to question. Streak dùng token xanh dương `primary`/`primary-soft` để đồng nhất màu nhấn ở hai theme; ảnh Home đã cập nhật theo màu cuối cùng. Ảnh kết quả quiz có chiều cao lớn hơn để thấy danh sách đáp án. Các ảnh khoanh đỏ của bản tham khảo được bỏ sau khi cập nhật bằng chứng mới.

Ảnh 16–17 ghi nhận tên/category dài xuống dòng trong catalog ở 390/1366 px; ảnh 18–19 ghi nhận quiz Regularization sau khi hoàn tất deck tạo thêm trong path Basics. Đây là bằng chứng sau hai finding P2 ngày 22/12.
