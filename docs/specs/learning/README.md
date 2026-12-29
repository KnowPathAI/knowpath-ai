# Learning

| Information | Value |
|---|---|
| Module owner | See [module owners](../../rules/module-owners.md) |
| Code scope | `apps/web/src/features/study/`, `apps/web/src/mocks/study.ts` |
| Status | Study Space mock, SCRUM-310; backend integration pending |

## 1. Purpose and boundaries

Study Space provides paths, a library of flashcards/quizzes/Feynman exercises, and session progress. Current mock behavior and limitations remain in [the Study Space guide](../../ui/study-space.md). This document records the invariants clarified by the SCRUM-310 review fixes; it does not define future backend behavior.

## 2. Important decisions

| Decision | Reason | Alternative | Task |
|---|---|---|---|
| Catalog names and categories wrap inside each card | Valid user input must remain readable, including unbroken strings | Hide or truncate overflowing text | SCRUM-310 review, 2026-12-22 |
| A path's available topics include its original topics and topics of generated items belonging to that path | Switching from a generated deck to a quiz must preserve its source topic even without the original item ID | Change the source topic to the path's fallback | SCRUM-310 review, 2026-12-22 |

## 3. Invariants

- Path titles up to 100 characters and categories up to 80 characters remain readable within the catalog card at mobile and desktop sizes. Path titles also remain inside the Home More paths card. A page without horizontal scrolling alone does not prove that a card's text is not clipped.
- Generated deck names up to 100 characters wrap within the flashcard study area, including after Next, Shuffle, session completion and Study again. Keep the full heading readable rather than truncating it.
- When a generated deck's topic is outside its path's original topics, Continue to quiz retains that topic, question set, title and source.
- Additional valid topics come only from items assigned to the current path. Unknown topics still use the existing path fallback; an item from another path does not expand the current path's topics.
- These fixes do not add generated topics to the original completion denominator or change the mock's best-score rules. Session state still resets on reload or leaving Study Space.

## 4. Interfaces

| Side | Interface |
|---|---|
| core | Not connected by this mock |
| ai | Fixed sample content; no generation or grading API |
| web | `PathCard` renders catalog content; `PathLayout` resolves path-scoped topics; `LearnPage` switches study modes |

## 5. Proposals and open questions

API-backed generation, persistence and future path-completion semantics remain outside these review fixes. See the existing [Study Space limitations](../../ui/study-space.md#dữ-liệu-và-giới-hạn).

### Quyết định nghiệp vụ đã xác nhận trong SCRUM-321

- VIEWER có thể tạo Quiz cá nhân từ trang Wiki có quyền đọc. Core kiểm quyền trước khi cung cấp dữ liệu cho AI. Chỉ chủ hồ sơ còn là thành viên workspace được xem và sửa hồ sơ qua Learning. Workspace kiểm membership ở mỗi yêu cầu. [Xác nhận của Tuấn](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10219)
- Learning khóa `page_id` và `version` của nguồn Wiki khi tạo Quiz hoặc bài luyện tập, rồi dùng đúng phiên bản khi sinh và chấm. Mỗi câu Quiz cần dẫn về đoạn nguồn. Cách chọn và kiểm tra đoạn gốc còn mở. [Xác nhận revision của Hải Đăng](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10223) · [Phân tích luồng](../../research/sprint-1/04-khoa.md#phần-a--phân-tích-module)
- Quiz sai có thể gợi ý ôn. Lịch FSRS đổi khi người học thực hiện một lượt ôn và gửi đánh giá hợp lệ. Phương án nhắc trong app nhận diện một lần nhắc theo người nhận, workspace, thẻ và hạn ôn gốc. [Xác nhận của Minh](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10220)
- Khi xét hoàn thành bước học, cần bằng chứng từ nhiều câu Quiz khác nhau. Một câu đúng vẫn có điểm và phản hồi. Các lần làm lại cùng bộ câu được giữ trong lịch sử luyện tập, không cộng dồn thành bằng chứng mới. Số câu tối thiểu và cách chọn điểm mastery được chốt trong LLD. [Phạm vi và tiêu chí SCRUM-321](scrum-321-learning-module-analysis.md#4-yêu-cầu-đã-chốt)

Các quy tắc trên là kết quả phân tích. Xem [câu hỏi còn mở trong spec](scrum-321-learning-module-analysis.md#6-câu-hỏi-còn-mở) để biết các phần cần làm rõ trước khi triển khai.

## 6. Change log

| Date | Task | Change |
|---|---|---|
| 2026-12-22 | SCRUM-310 | Record catalog readability and generated-topic continuity invariants, with end-to-end regressions |
| 2026-12-22 | SCRUM-310 | Extend long-name readability to Home More paths and generated flashcard deck headings |
| 2026-12-29 | SCRUM-321 | Ghi các quyết định đã đối chiếu về quyền, nguồn Quiz và lịch ôn |
