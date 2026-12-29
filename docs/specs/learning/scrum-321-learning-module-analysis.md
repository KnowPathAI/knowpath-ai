# SCRUM-321: Phân tích Learning, Learner Memory và Notification

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-321](https://bro73.atlassian.net/browse/SCRUM-321) |
| Module | `learning`, `learner-memory`, `notification` |
| Người làm | Phạm Đăng Khoa |
| Trạng thái | Đang làm |

## 1. Mục tiêu

Giúp reviewer lần theo dữ liệu từ một lượt học đến hồ sơ người học, gợi ý bước tiếp theo và thông báo. Gửi Từ Phúc Nguyên review phần A chậm nhất 30/12/2026.

## 2. Tham chiếu

- [Tài liệu module Learning](README.md), [HLD](../../hld.md) và [thiết kế CSDL](../../db/design.md).
- [Bài phân tích và minh chứng](../../research/sprint-1/04-khoa.md), [mẫu Sprint 1](../../research/sprint-1/00-mau.md) và [nghiên cứu SCRUM-306](../../research/memory-feynman-decisions.md).
- [Đề xuất K1 và K3 của Tuấn](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10204).
- [Xác nhận K1 và K3 của Tuấn ngày 28/12/2026](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10209).
- [Xác nhận và đề xuất cho K3 của Minh ngày 28/12/2026](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10213) và [bốn nhóm đang đối chiếu](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10218).
- [Tuấn xác nhận quyền tạo Quiz và truy cập hồ sơ ngày 28/12/2026](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10219).
- [Minh xác nhận hướng chống nhắc ôn trùng ngày 28/12/2026](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10220).
- [Hải Đăng xác nhận phiên bản Wiki và mức dẫn nguồn ngày 28/12/2026](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10223).
- [Nguyên xác nhận đầu ra AI và đề xuất cách xử lý lỗi ngày 29/12/2026](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10224).
- Khoa xác nhận các nguồn đã biết cho vòng phân tích này là Jira và repo.

## 3. Phạm vi

- Cập nhật phần A và minh chứng phần A trong `docs/research/sprint-1/04-khoa.md`. Phân tích Quiz, Flashcard, Feynman, điều kiện mở khóa, bằng chứng và sửa suy luận trong hồ sơ, nhắc ôn, lời mời và thông báo kết quả job.
- Giữ các nội dung khác theo phân công Sprint 1. So sánh thuật toán và mô phỏng phần B thuộc SCRUM-322. Đầu ra SCRUM-321 là Markdown.

## 4. Yêu cầu đã chốt

- Nêu người dùng, mục tiêu và ranh giới. Với mỗi chức năng, ghi dữ liệu mẫu, bên cung cấp, bên sử dụng, nơi lưu, người kiểm quyền và kết quả khi bị từ chối.
- Dùng một bộ dữ liệu xuyên suốt để lần theo câu trả lời sai đến lịch ôn, chỉ rõ bằng chứng, cách sửa suy luận và cách tránh nhắc trùng. Sơ đồ có luồng thành công và ít nhất một nhánh lỗi với trạng thái sau lỗi.
- Trong ca phân tích được Khoa chọn, Quiz sai tạo bằng chứng và gợi ý ôn thẻ liên quan. Chỉ khi người học ôn Flashcard và gửi đánh giá hợp lệ thì Learning mới tính lại lịch FSRS của thẻ.
- Bước tiếp theo chỉ mở khi bước trước đã hoàn thành, mức thành thạo đạt ngưỡng cấu hình và người học còn quyền đọc trang. Thiếu một trong ba điều kiện thì bước vẫn khóa.
- Qua API Learning, chỉ chủ hồ sơ còn là thành viên workspace được xem và sửa hồ sơ của mình. Workspace kiểm membership ở mỗi yêu cầu. Quyền quản trị workspace không cấp thêm quyền đọc hoặc sửa hồ sơ người khác qua API này. Tuấn xác nhận ngày 28/12/2026.
- VIEWER được tạo Quiz cá nhân từ trang Wiki mà họ có quyền đọc. `core` kiểm quyền trên trang trước khi cung cấp dữ liệu cho AI hoặc tạo Quiz. Tuấn xác nhận ngày 28/12/2026.
- Khi tạo Quiz hoặc bài luyện tập, Learning lưu `page_id` và `version` của từng trang được chọn, rồi dùng đúng bản khi sinh và chấm. Theo phương án Hải Đăng xác nhận ngày 28/12/2026, dẫn nguồn đến trang Wiki và revision, kèm câu trích nếu có. `wiki_citations` liên kết đoạn nguồn với cả revision.
- Nguyên xác nhận Quiz trả câu hỏi, đáp án, giải thích và tham chiếu nguồn. Feynman trả ý đúng, thiếu, sai hoặc `unverifiable` cùng tham chiếu Wiki. Learning kiểm tra cấu trúc và nguồn trước khi Core lưu kết quả.
- Đối chiếu phụ thuộc ngày 29/12/2026. Ghi trang và revision, người và ngày xác nhận. Với bất đồng, ghi hai phương án cùng người quyết định và hạn xử lý.

## 5. Quyết định kỹ thuật

| Quyết định | Lý do | Phương án khác | Lâu dài? |
|---|---|---|---|
| Dùng ranh giới `core` và `ai` theo HLD làm cơ sở phân tích | `core` kiểm quyền và ghi PostgreSQL. `ai` sinh nội dung hoặc chấm tự luận | Theo kiến trúc hiện hành | Đã có trong HLD |
| Xử lý lỗi AI theo đề xuất của Nguyên: luồng đồng bộ trả HTTP `504` với `llm_timeout` khi timeout, HTTP `502` với `ai_invalid_response` khi thiếu trường hoặc sai schema. Luồng nền ghi trạng thái và lý do lỗi vào job | Giữ bài nộp nếu cần chấm lại. Không lưu kết quả thành công hoặc cập nhật mức thành thạo và hồ sơ khi lỗi | Không áp dụng | Đã đối chiếu 29/12/2026. Mã `ai_invalid_response` cần bổ sung vào hợp đồng |
| K1: Workspace quản lý lời mời. Notification gửi và thử lại email theo `invitation_id`, tạo thông báo trong app khi có tài khoản. Workspace chỉ cấp link mới khi lời mời chưa được nhận, chưa bị thu hồi và chưa hết hạn. Link cũ hết hiệu lực | CSDL lưu digest của token. Workspace giữ quyền quản lý hiệu lực, Notification dùng chung cơ chế gửi | Workspace tự gửi và thử lại email | Tuấn xác nhận 28/12/2026 |
| K3: Notification hỏi Workspace kiểm quyền hiện tại và chỉ thông báo một lần mỗi lượt. Generation kiểm quyền khi mở kết quả. Theo hợp đồng Minh đề xuất, Core Job phát `workspace_id`, `job_id`, `requested_by`, `attempt`, `status`, `kind` sau khi lưu trạng thái cuối của đúng lượt. Dùng `deck_id` khi có file, dùng `job_id` để mở lỗi khi chưa có file. Khóa chống trùng đề xuất là `(workspace_id, user_id, job_id, attempt)` | Quyền có thể thay đổi trong lúc chờ job và sau khi gửi thông báo. Mã lượt chạy giúp phân biệt sự kiện lặp và lượt người dùng chạy lại | Job kiểm quyền ngay lúc phát kết quả | Tuấn và Minh xác nhận hướng xử lý 28/12/2026. Hợp đồng sự kiện và migration thuộc bước triển khai |
| Q7: Notification dùng một dòng `notifications` để lưu thông báo và khóa chống trùng. Minh đề xuất migration mới thêm `card_id`, `original_due_at` và chỉ mục duy nhất theo `(user_id, workspace_id, card_id, original_due_at)` cho `REVIEW_DUE`. Lấy hạn gốc từ `card_schedules.due_at` và kiểm tra lại hạn cùng quyền trước khi ghi | Ghi một lần trong giao dịch, bỏ qua xung đột khi quét lặp. Giữ dòng đã đọc để giữ khóa. Hạn mới có khóa mới | Lưu khóa ở bảng riêng trong cùng giao dịch nếu cần xóa thông báo trước khi kỳ ôn kết thúc | Minh xác nhận hướng xử lý 28/12/2026. Thay đổi schema thuộc bước triển khai |

## 6. Câu hỏi còn mở

| Điểm cần chốt | Người cần trả lời | Hạn đối chiếu |
|---|---|---|
| Chốt schema đầu ra Quiz và Feynman trong Learning, tùy chọn JSON/schema dùng chung ở Gateway và mã `ai_invalid_response` trong hợp đồng | Khoa, Nguyên | Khi chốt LLD |
| V4 yêu cầu `source_id` và `chunk_key` cho từng câu Quiz. Cần chốt cách xác định hai trường này khi Wiki hiện chỉ liên kết các đoạn tài liệu gốc theo revision | Khoa, Minh, Hải Đăng | Khi chốt LLD |
| Chính sách lưu giữ hồ sơ sau khi Workspace gỡ thành viên. Tuấn đề xuất giữ nguyên để người được mời lại giữ tiến độ. Nếu chọn xóa mềm hoặc dọn theo hạn, Learning xử lý và Workspace phát sự kiện gỡ thành viên | Khoa, Tuấn | Khi chốt LLD |

Ca mẫu tạm lấy điểm của trang ở bước trước để đánh giá ngưỡng của bước tiếp theo. Quy tắc dùng trang nào khi lộ trình có nhiều trang cần được Khoa chốt khi thiết kế luồng mở khóa. Phần A chỉ minh họa thẻ cùng trang và revision, trong tình huống chỉ có một thẻ phù hợp.

## 7. Tiêu chí hoàn thành

- [ ] Khi đọc từng chức năng thì thấy dữ liệu mẫu, bên gửi, bên nhận, nơi lưu, điều kiện truy cập và trường hợp bị từ chối, kiểm bằng bảng phần A đối chiếu với HLD và thiết kế CSDL.
- [ ] Khi lần theo một câu trả lời sai thì thấy kết quả chấm, bằng chứng, cách sửa suy luận, lịch ôn và xử lý nhắc trùng, kiểm bằng bộ dữ liệu mẫu và sơ đồ có cả nhánh lỗi.
- [ ] Khi lần lượt thiếu điều kiện hoàn thành bước trước, điểm đạt ngưỡng hoặc quyền đọc thì bước tiếp theo vẫn khóa, kiểm bằng các ca đối chiếu trạng thái trong phần A.
- [ ] Khi chủ hồ sơ còn quyền workspace thì Learning cho xem và sửa. Khi người gọi là tài khoản khác hoặc đã mất quyền workspace thì Learning từ chối, kiểm bằng các ca truy cập hồ sơ trong phần A.
- [ ] Khi VIEWER có quyền đọc trang Wiki thì được tạo Quiz cá nhân từ trang đó. Khi VIEWER không có quyền đọc thì không tạo Quiz, kiểm bằng bảng quyền và sơ đồ nhánh lỗi trong phần A.
- [ ] Khi hai lần quét thấy cùng người nhận, workspace, thẻ và hạn ôn thì chỉ có một thông báo trong app. Khi thẻ có hạn mới thì có thể tạo thông báo mới, kiểm bằng hai ca quét trong phần A.
- [ ] Khi đối chiếu phụ thuộc thì thấy người và ngày xác nhận hoặc các phương án còn mở kèm người quyết định và hạn xử lý, kiểm bằng bảng minh chứng phần A và các liên kết xác nhận.
