# Luồng mock Study Space

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-310](https://bro73.atlassian.net/browse/SCRUM-310) |
| Người làm | Phạm Đăng Khoa (bản đầu), Từ Phúc Nguyên (thiết kế lại) |
| Reviewer | Hải Đăng, Từ Phúc Nguyên |

## Màn hình

Study Space có menu trái riêng: Home, Learning paths. Màn Memory tạm gỡ vì nghiệp vụ F31 mới ở mức draft (xem [S12](../research/memory-feynman.md)). Menu ẩn khi đang làm một bài (flashcard, quiz, Feynman) để người học tập trung.

| Route | Tương tác |
|---|---|
| /study | Home: Continue learning (thẻ có ảnh bìa, thanh %, Resume), Recent activity (bài làm gần đây, mở lại đúng bài), More paths (thẻ có ảnh bìa). Cột phải: streak nhấn màu cam với lịch tuần, ô số thẻ đã xem và điểm quiz trung bình |
| /study/paths | Lưới learning path, mỗi thẻ có ảnh bìa lớn: tab All, In progress, Completed, tìm kiếm, nhãn trạng thái Not started, In progress, Completed, thanh % |
| /study/paths/new | Tạo path 2 bước: Overview (tên, nhóm, mô tả, màu bìa), rồi chọn nguồn học theo 3 tab: trang wiki, cụm trên đồ thị, cả tài liệu hoặc sách |
| /study/paths/:pathId | Chuyển thẳng tới thư viện của path |
| /study/paths/:pathId/learn | Thư viện của path: tab All, Flashcards, Quiz, Feynman, tìm kiếm, mỗi bài là một thẻ có ảnh bìa, tên riêng, nhãn loại, chủ đề và trạng thái. Nút New mở menu Flashcards/Quiz/Feynman, rồi dialog chọn nguồn (trang wiki, cụm, tài liệu), số thẻ/câu và Generate (mô phỏng AI) |
| /study/paths/:pathId/learn?step=&mode=cards | Flashcard: lật bằng click hoặc Space, Previous/Next (phím mũi tên), nút Shuffle trộn thẻ, nút con mắt bật/tắt hiệu ứng xoay, màn All cards viewed |
| /study/paths/:pathId/learn?step=&mode=quiz | Quiz một câu mỗi lần: trắc nghiệm, đúng/sai, điền từ, ghép cặp. Phản hồi hiện ngay dưới đáp án kèm đáp án đúng, giải thích và nguồn. Câu hỏi và đáp án cỡ lớn. Màn kết quả đơn giản: điểm %, một dòng tóm tắt, nút luyện lại câu sai và làm lại, rồi danh sách câu với đáp án của bạn, đáp án đúng và nút Why? mở giải thích |
| /study/paths/:pathId/learn?step=&mode=explain | Feynman dạng chat (ô nhập cố định ở đáy, tự giãn): bước xử lý, điểm hiểu bài (số ý đúng trên tổng), phản hồi Correct/Missing/Incorrect, nhãn Sample feedback, cột lịch sử các lần giải thích |

## Luồng nghiệm thu

Home → Resume trên path đang học → thư viện → chọn một quiz → làm hết 5 câu. Đạt từ 80% thì chủ đề đó được đánh dấu hoàn thành và % của path tăng. Dưới 80% thì màn kết quả mời luyện lại câu sai. Lượt luyện câu sai không đổi điểm.

Path là một kho bài học mở: không khóa bước, người học tự chọn flashcard, quiz hay Feynman và làm bao nhiêu tùy ý. Có chia module hay không là phần nhóm Learning (Khoa) thiết kế tiếp.

Nguồn mở trong dialog với nội dung mẫu tương ứng, độc lập với trang Wiki đang phát triển. Mọi trạng thái học tồn tại trong provider của Study Space, giữ qua điều hướng và reset khi reload hoặc rời Study Space.

## Việc còn mở cho nhóm Learning

Bản này là khung UI tham khảo. Khoa thiết kế lại toàn bộ theo khung này và chốt các điểm sau:

| Màn | Việc cần làm |
|---|---|
| Home | Ô streak và thống kê bên phải, khối Recent activity: tự chọn số liệu, màu và cách trình bày |
| New path | Bước Overview chưa có chỗ tải ảnh bìa, hiện chỉ chọn màu |
| Quiz | Câu ghép cặp: cách nối term với meaning còn khó theo dõi, cần thiết kế lại |
| Quiz | Màn kết quả chưa đạt, cần thiết kế lại phần điểm và danh sách câu |
| Feynman | Phần phản hồi còn rối (bước xử lý, điểm hiểu bài, ba nhóm ý), cần gọn lại |
| Memory | Chưa làm UI cho tới khi nghiệp vụ F31 được chốt |

## Trạng thái kiểm tra

Thêm `?state=loading`, `?state=empty`, `?state=error` vào từng route. Retry bỏ riêng tham số state.

## Quy tắc bản mock

- Dữ liệu Machine Learning, 4 path mẫu có tiến độ khác nhau (0%, 50%, 100%) để thấy đủ trạng thái.
- Tên bài trong thư viện, streak, số liệu Home và phản hồi Feynman là dữ liệu mẫu. Feynman ghi rõ Sample feedback trên giao diện.
- Flashcard không chấm độ khó. Lịch FSRS sẽ được nối khi triển khai F28.
- Hiệu ứng lật thẻ vẫn chạy khi hệ điều hành bật giảm chuyển động, vì người học có nút tắt riêng. Ngoại lệ này nằm trong `src/index.css`, chỉ áp cho `[data-flip-card="on"]`.
- Ảnh bìa lấy từ `public/study/cover-*.jpg`, chọn theo id. Đây là ảnh tạm, cần thay bằng ảnh có giấy phép trước khi phát hành.
- Bài tạo bằng nút New, lịch sử Feynman và Recent activity chỉ sống trong phiên.

## Kiểm tra

Chạy `npm run test:ui -- tests/ui/study.spec.ts tests/ui/layout.spec.ts` để kiểm tra Home, thư viện, flashcard, quiz, Feynman và bố cục ở các cỡ màn. Dùng `npm run dev` để xem các route và trạng thái.

## Ảnh chụp

Ảnh các màn ở 1440 × 900 nằm trong [study-space/](./study-space/).
