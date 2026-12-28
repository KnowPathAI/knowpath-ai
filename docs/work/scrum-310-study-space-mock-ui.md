# SCRUM-310 · Mock Study Space

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-310](https://bro73.atlassian.net/browse/SCRUM-310) |
| Người làm docs | Phạm Đăng Khoa |
| Người review | Hải Đăng, Từ Phúc Nguyên |
| Version hiện tại | 8 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-20 | Phạm Đăng Khoa | Sáu màn hình mock và luồng mở khóa quiz |
| 2 | 2026-12-20 | Phạm Đăng Khoa | Bổ sung mastery và lịch sử trong phiên, kiểm tra form, nguồn và responsive 320 px |
| 3 | 2026-12-20 | Phạm Đăng Khoa | Ghi lệnh và kết quả kiểm tra lại, đồng bộ phạm vi nghiệm thu và reviewer trong description Jira |
| 4 | 2026-12-21 | Phạm Đăng Khoa | Hoàn thiện thư viện mở theo khung #38 và review, thay ảnh, thêm upload và test hồi quy |
| 5 | 2026-12-21 | Phạm Đăng Khoa | Đổi streak sang token xanh dương chung cho hai theme, cập nhật ảnh Home và đồng bộ dev trước review lại |
| 6 | 2026-12-21 | Phạm Đăng Khoa | Chốt motion flashcard theo hệ điều hành, bỏ nút animation và chữ Back to question; bổ sung test hai chế độ |
| 7 | 2026-12-22 | Phạm Đăng Khoa | Sửa tên/category dài bị cắt và giữ topic từ deck tạo thêm sang quiz; thêm hồi quy và module doc |
| 8 | 2026-12-22 | Phạm Đăng Khoa | Sửa tên path dài ở Home More paths và tên deck dài trong vùng học flashcard; mở rộng test theo thao tác |

## Task làm gì

Dựng mock Study Space cho người học theo UI kit S05: Home, thư viện lộ trình mở, tạo path và bài học, flashcard, quiz đa dạng, Feynman dạng chat. Phạm vi cuối theo yêu cầu review 2026-12-21: bỏ khóa bước và hoãn UI Memory đến khi F31 được chốt.

## Kết quả

[Luồng và giới hạn](../ui/study-space.md), [ảnh bìa và prompt](../ui/study-space-assets.md), [ảnh chụp](../ui/study-space/). Home gọn ở desktop/mobile, thống kê khớp session và dữ liệu mẫu. Tạo path có ảnh bìa, kiểm tra form và file. Quiz ghép cặp có ký hiệu cặp, đổi/reset và nhận xét từng cặp; kết quả có điểm lần này/best, trạng thái chủ đề/path, đúng/sai, đáp án đúng, giải thích/nguồn, lọc câu sai và luyện riêng. Feynman thu gọn phản hồi, phân biệt bài mẫu với bản nháp và ngắt chuỗi dài.

Khung của Từ Phúc Nguyên được tiếp nhận bằng fast-forward từ `07b11dd`, giữ lịch sử tác giả. Codex hỗ trợ hoàn thiện giao diện, test, ảnh và tài liệu; kết quả được kiểm tra bằng build, unit test, Playwright, đối chiếu code và ảnh chụp production preview.

Hai finding P2 ngày 22/12 được sửa: text dài xuống dòng trong catalog, và deck tạo thêm ngoài topic gốc tiếp tục sang đúng quiz/câu hỏi/nguồn. Bản sửa chỉ giới hạn layout của `PathCard` và cách xác nhận topic trong `PathLayout`; không đổi nội dung mẫu, ngưỡng điểm hay mẫu số tiến độ. Quy tắc lâu dài được ghi ở [module Learning](../specs/learning/README.md).

## Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi |
|---|---|---|---|
| Thư viện mở theo khung #38 | Giữ lộ trình khóa/mở của bản đầu | Yêu cầu review mới cho người học tự chọn bài | Thay luồng nghiệm thu và tài liệu Jira cũ |
| Hoãn UI Memory | Chỉ sửa lỗi overflow của Memory cũ | Reviewer yêu cầu đợi F31 chốt nghiệp vụ | Chưa demo Memory trong task này |
| Giữ best score, tách điểm lần làm | Dùng điểm hiện tại làm trạng thái tiến độ | Retake dưới ngưỡng không làm mất thành quả | Phải hiển thị rõ hai loại điểm |
| Ghép cặp bằng ký hiệu và danh sách cặp | Vẽ dây/kéo thả | Dùng được ở mobile và bàn phím, không phụ thuộc màu | Mất thêm chiều cao cho danh sách cặp |
| Feynman phản hồi mẫu gọn, có bài mẫu để đối chiếu | Giữ ba khối xử lý/điểm/phản hồi của frame | Giảm nhiễu và không khiến người học tưởng AI đã chấm bài riêng | Chưa có chấm Feynman thực |
| Tạo bộ ảnh bằng imagegen | Giữ ảnh mạng tạm/watermark | Chủ task yêu cầu tạo ảnh riêng | Ba ảnh PNG tăng kích thước repo; có lazy loading |
| React provider và data URL cho cover | API upload/lưu lâu dài | Đúng phạm vi mock Sprint 0 | Reload hoặc rời Study Space sẽ reset |
| Streak dùng `primary`, `primary-soft`, `primary-foreground` | Nền vàng và màu warning | Chủ task yêu cầu đồng nhất màu nhấn với app ở cả sáng/tối | Dùng chữ/icon để giữ thông tin ngày học, không dựa riêng vào màu |
| Motion flashcard tự theo hệ điều hành, bỏ nút animation | Khôi phục ngoại lệ CSS hoặc cho bật/tắt riêng | Chủ task chốt xử lý trực tiếp trong PR #37: thường thì xoay, giảm chuyển động thì đổi mặt ngay | Không cho ghi đè lựa chọn giảm chuyển động trong ứng dụng |

## Kiểm tra đã chạy

Ngày 2026-12-21, các lệnh npm chạy từ `apps/web`:

| Lệnh | Kết quả |
|---|---|
| `npm test` | 19 file, 64/64 unit test đạt; thêm test tiến độ và trạng thái thư viện mở |
| `npm run lint` | Đạt; còn 2 cảnh báo Fast Refresh sẵn có ở auth context và button |
| `npm run format:check` | Đạt |
| `npm run test:ui -- tests/ui/study.spec.ts tests/ui/layout.spec.ts` | 75/75 đạt trên 5 viewport; gồm các tình huống review và layout sáng/tối |
| Kiểm tra lại các ca quiz (lệnh bên dưới) | 10/10 đạt trên 5 viewport sau chỉnh focus/cuộn màn kết quả |
| Build TypeScript/Vite qua web server Playwright | Đạt; còn cảnh báo bundle ứng dụng lớn hơn 500 kB |

```bash
npm run test:ui -- tests/ui/study.spec.ts --grep 'quiz passes|quiz review'
```

Ảnh production preview được đối chiếu trên desktop/mobile và dark. Test mới kiểm tra chuỗi dài sau tương tác, thay vì chỉ fixture mặc định; nhãn từng đáp án, retake và path cuối; ghép cặp/đổi/reset; cover hợp lệ, file giả và quá giới hạn. Lỗi Memory cũ được loại khỏi luồng vì màn này hoãn theo yêu cầu review, không ghi nhận là đã sửa nghiệp vụ Memory. Chưa kiểm tra thiết bị thật/iOS Safari.

Sau đổi màu streak: `npm run test:ui -- tests/ui/study.spec.ts tests/ui/layout.spec.ts --grep 'study has a left menu|routes keep controls'` đạt **15/15** (Home và layout sáng/tối trên 5 viewport); web server Playwright build TypeScript/Vite thành công. Hook format/lint của commit `f8b6432` đạt, còn hai cảnh báo Fast Refresh có sẵn. Đã xem lại ảnh production Home ở desktop/mobile, hai theme; ảnh 01, 11, 13 được cập nhật và thêm 14 (Home desktop dark). Nhánh đã merge `origin/dev` ở `1aae644` để đáp ứng điều kiện cập nhật trước review.

Sau chốt hành vi flashcard: `npm run test:ui -- tests/ui/study.spec.ts --grep flashcard` đạt **15/15** trên 5 viewport. Test đo `transitionDuration` 0,7 giây ở `no-preference`; ở `reduce`, `transitionProperty` là `none`, thẻ đạt góc 180° ngay và không có animation đang chạy. Kiểm tra bấm mặt sau để quay lại, nút animation/chữ Back to question không còn, luồng Next/Finish/Study again/Shuffle vẫn hoạt động. Web server Playwright build TypeScript/Vite thành công. Ảnh production flashcard 06 và 15 được cập nhật để reviewer đối chiếu.

Hai test mới `created path keeps long name and category readable in the catalog` và `created deck continues to a quiz of the same topic outside the original path` đều fail trước bản sửa. Sau sửa, lệnh `npm run test:ui -- tests/ui/study.spec.ts --grep 'created path keeps|created deck continues'` đạt **10/10** trên 5 viewport. Test thứ nhất kiểm tra text không vượt mép card, thay vì chỉ kiểm tra overflow toàn trang; test thứ hai tạo deck từ nguồn ngoài topic gốc, hoàn tất rồi kiểm tra URL, tên quiz, câu hỏi và nguồn. Sau đồng bộ dev mới, lint và format check đạt, unit test đạt **92/92** (28 file); toàn bộ `study.spec.ts` và `layout.spec.ts` đạt **95/95**. Web server Playwright build TypeScript/Vite thành công. Ảnh 16–19 được đối chiếu ở mobile/desktop. Kết quả CI HEAD và phạm vi chưa kiểm chứng được ghi trong mục Verification của PR.

Review tiếp theo tại `6da7244`: sửa tên path dài bị cắt trong Home → More paths và tên deck dài tràn vùng học flashcard. Quy tắc cập nhật ở [module Learning](../specs/learning/README.md#3-invariants), luồng ở [Study Space](../ui/study-space.md). Hai hồi quy tái hiện bằng tên hợp lệ 85 ký tự: trước sửa, mép tên path ở khoảng 947 px so với mép card 374 px, tên deck ở khoảng 971 px so với vùng học 390 px. Test mở rộng luồng tạo path → catalog → Home, và tạo deck → Next → Shuffle → Finish → Study again; đo đầy đủ chiều rộng/chiều cao chữ và mép vùng chứa.

Sau đồng bộ `dev` tại `7ef43d8`, `npm run lint`, `npm run format:check` và `npm test` đạt (**165/165**, 35 file). Chạy lại toàn bộ `study.spec.ts` + `layout.spec.ts` đạt **100/100**, gồm 10 lượt của hai ca tên dài trên 320/390/768/1024/1366 px và layout sáng/tối. Web server Playwright build TypeScript/Vite thành công. Không thêm tính năng ngoài hai finding; chưa kiểm thiết bị thật/iOS Safari. Kết quả CI bản nộp lại được ghi ở Verification của PR và Evidence Jira.

## Còn mở

- Chờ hai reviewer duyệt lại; chỉ squash merge khi đủ approval, CI xanh và nhánh cập nhật với `dev`, rồi chuyển Jira Done.
- Nối API, upload/lưu ảnh, sinh bài và chấm Feynman thật, lịch FSRS khi triển khai tính năng sau LLD.
- UI Memory chỉ triển khai khi F31 được chốt; cần task và tiêu chí riêng cho phần này.
