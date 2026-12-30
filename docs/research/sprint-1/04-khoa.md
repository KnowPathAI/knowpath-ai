# Học tập thích ứng và hồ sơ người học

Khoa · [S1.08 · SCRUM-321](https://bro73.atlassian.net/browse/SCRUM-321) do Nguyên duyệt · [S1.09 · SCRUM-322](https://bro73.atlassian.net/browse/SCRUM-322) do Tuấn duyệt · [Kế hoạch](README.md)

Đối chiếu đủ mục **Việc cần làm** của [phần A](https://bro73.atlassian.net/browse/SCRUM-321) và [phần B](https://bro73.atlassian.net/browse/SCRUM-322). Các gợi ý dưới đây chỉ là điểm bắt đầu.

## Phần A — Phân tích module

**Người dùng và mục tiêu.** Người học trong workspace dùng trang Wiki để luyện tập, xem phản hồi và biết bước tiếp theo. Chủ hồ sơ xem bằng chứng và sửa nhận định về mình. Người nhận lời mời hoặc người tạo job cần biết khi nào có việc cần xử lý hoặc kết quả để xem.

**Phạm vi.** Phần A mô tả dữ liệu giữa Learning, Learner Memory và Notification, từ một lượt học đến gợi ý và nhắc ôn, cùng các phụ thuộc cho lời mời và kết quả job. Việc so sánh thuật toán thuộc SCRUM-322. Các ID, điểm và thời điểm bên dưới là dữ liệu giả định dùng để đối chiếu với [HLD](../../hld.md) và [thiết kế CSDL](../../db/design.md).

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| learning | Trang Wiki, mục tiêu học, câu trả lời | Quiz, flashcard, nhận xét Feynman, lịch ôn và lộ trình | Đăng cung cấp Wiki, Nguyên cung cấp gateway |
| learner-memory | Sự kiện học và kết quả đã chấm | Hồ sơ có bằng chứng, mức thành thạo | Tuấn xác nhận phạm vi dữ liệu cá nhân |
| notification | Lịch đến hạn, lời mời hoặc sự kiện job | Thông báo đúng người, trạng thái đã đọc | Minh và Tuấn xác nhận sự kiện đầu vào |

### Dữ liệu và quyền theo chức năng

Ví dụ xuyên suốt dùng người học `lan`, workspace `ws-db` và trang `sql-join` revision `7`. Các ID bên dưới là tên rút gọn để dễ theo dõi. `core` xác thực và kiểm quyền trước khi đọc Wiki hay gửi ngữ cảnh sang `ai`, rồi kiểm tra kết quả trước khi ghi PostgreSQL.

| Module / chức năng | Dữ liệu mẫu đầu vào | Đầu ra dự kiến | Điều kiện truy cập và nơi kiểm tra | Khi bị từ chối |
|---|---|---|---|---|
| Learning / tạo Quiz | Web gửi trang được chọn và mục tiêu mẫu “phân biệt INNER JOIN và LEFT JOIN”. Core lấy `sql-join@7` và các đoạn tài liệu gốc thuộc revision mà Lan được đọc | Mỗi câu Quiz có đáp án, giải thích và dẫn đến đoạn gốc qua `source_id`, `chunk_key`, cùng `page_id`, `version` của Wiki. Web nhận câu hỏi đã lọc đáp án. Cách chọn và kiểm tra đoạn được đề xuất bên dưới | VIEWER được tạo Quiz cá nhân từ trang mình có quyền đọc. Core kiểm quyền trên Wiki và từng đoạn nguồn trước khi gửi AI, rồi kiểm tra lại tham chiếu trước khi lưu | Thiếu quyền đọc trang thì dừng trước khi gọi AI. Câu thiếu đoạn hỗ trợ hoặc trả mã ngoài tập được cấp thì chưa được lưu |
| Learning / chấm Quiz | Lan nộp `attempt-1`, câu 2 chọn INNER JOIN khi đề yêu cầu giữ toàn bộ dòng bên trái. Learning lấy đáp án từ `quiz_questions` | Learning lưu bài và câu trả lời vào `quiz_attempts`, `quiz_answers`. Web nhận kết quả. Learner Memory nhận kết quả đã chấm làm bằng chứng | Learning tại `core` kiểm quyền làm Quiz, người sở hữu bài làm và workspace. Đáp án được tra tại `core` | Từ chối thao tác và giữ nguyên kết quả đã lưu |
| Learning / ôn Flashcard | Lan ôn `card-1` về LEFT JOIN, tự đánh giá mức `1`. Learning đọc lịch của cặp Lan và `card-1` | Learning ghi lượt vào `card_reviews` và lịch mới vào `card_schedules`. Web hiển thị hạn mới, Notification dùng lịch đến hạn | Learning tại `core` kiểm người đang ôn, workspace, thẻ và lịch thuộc đúng người | Giữ nguyên lịch và lịch sử của lượt ôn |
| Learning / đánh giá Feynman | Lan giải thích LEFT JOIN bằng lời của mình. Learning gửi đề, revision và tiêu chí chấm cho `ai` | `ai` trả nhận xét theo tiêu chí, gồm ý đúng, thiếu, sai hoặc `unverifiable` nếu thiếu căn cứ, kèm tham chiếu Wiki. Learning kiểm tra phản hồi trước khi Core lưu vào `feynman_sessions` và trả cho Lan | `core` kiểm quyền đối với trang và phiên của Lan | Từ chối đọc hoặc nộp phiên ngoài phạm vi |
| Learning / mở khóa bước học | Learning đọc bước trước, ngưỡng của bước tiếp theo trong `study_steps`, mức thành thạo trong `page_mastery` và quyền đọc trang | Web nhận `AVAILABLE` khi bước trước đã `COMPLETED`, điểm đạt ngưỡng và còn quyền đọc trang | Learning tại `core` kiểm chủ lộ trình và hỏi Workspace/Wiki về quyền hiện tại đối với trang | Thiếu điều kiện thì bước vẫn `LOCKED`. Người ngoài phạm vi không đọc được lộ trình hoặc bước |
| Learner Memory / lưu bằng chứng và đọc hồ sơ | Learning cung cấp kết quả Quiz đã chấm của `attempt-1`, kèm người học, workspace và trang liên quan | `learning_events` giữ bằng chứng. `learner_facts` dẫn về bằng chứng cùng người và workspace. `learner_profiles` giữ bản tóm tắt để chủ hồ sơ đọc qua Learning | Learning tại `core` kiểm danh tính chủ hồ sơ. Workspace kiểm membership hiện tại ở mỗi yêu cầu | Từ chối đọc khi người gọi là tài khoản khác hoặc đã bị gỡ khỏi workspace |
| Learner Memory / sửa suy luận | Lan chỉ ra rằng một nhận định về khả năng dùng LEFT JOIN diễn giải sai kết quả học | Learning sửa hoặc xóa fact theo thao tác được yêu cầu, rồi tính lại hồ sơ theo thiết kế CSDL | Learning tại `core` kiểm người gọi là chủ hồ sơ còn quyền workspace và fact cùng phạm vi với bằng chứng | Từ chối sửa và giữ nguyên fact, bản tóm tắt nếu người gọi không phải chủ hồ sơ hoặc đã mất quyền workspace |
| Notification / nhắc ôn và đọc thông báo | Learning cung cấp kỳ ôn của `card-1`. Hạn ôn gốc lấy từ `card_schedules.due_at` của kỳ đó | Notification ghi một thông báo in-app `REVIEW_DUE` trong `notifications` cho cùng người, workspace, thẻ và hạn ôn gốc. Khi người nhận đánh dấu đã đọc, cập nhật `read_at` | Notification tại `core` kiểm tra lại hạn còn khớp và người nhận còn quyền trước khi ghi. Khi đọc thông báo, kiểm tra đúng người nhận | Bỏ qua kỳ ôn đã đổi hạn hoặc người nhận mất quyền. Từ chối tài khoản khác đọc hoặc cập nhật `read_at` |
| Notification / lời mời workspace | Workspace cung cấp email, tên workspace, người mời, vai trò, link mời và hạn dùng cho lời mời `invite-1` | Theo đề xuất K1, Notification gửi email và tạo `INVITATION` trong `notifications` nếu có `user_id` | Workspace quản lý lời mời. Notification hỏi Workspace kiểm tra hiệu lực trước mỗi lần thử lại email | Dừng thử lại khi lời mời hết hạn hoặc bị thu hồi. Với người chưa có tài khoản, chỉ gửi email |
| Notification / kết quả job | Job phát kết quả của `job-7`, lượt `2`, cho người tạo Lan trong `ws-db`, kèm trạng thái | Theo đề xuất K3, Notification tạo một `JOB_SUCCEEDED` hoặc `JOB_FAILED` cho mỗi lượt chạy. Link mở kết quả do bên phục vụ slide hoặc video kiểm quyền | Notification hỏi Workspace xem người tạo còn quyền ngay trước khi gửi | Nếu Lan đã mất quyền, bỏ qua thông báo. Nếu quyền bị thu hồi sau khi gửi, nơi phục vụ kết quả từ chối mở link |

**K1 — Lời mời.** Tuấn xác nhận ngày 28/12/2026 rằng Notification dùng `invitation_id` để yêu cầu gửi lại trên cùng lời mời. Workspace kiểm tra lời mời chưa được nhận, chưa bị thu hồi và chưa hết hạn. CSDL lưu digest của token, nên Workspace cấp link mới cho cùng lời mời và link cũ hết hiệu lực. [Xác nhận của Tuấn](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10209)

**K3 — Kết quả job.** Tuấn và Minh thống nhất Notification kiểm quyền của người tạo với Workspace ngay trước khi gửi. Generation kiểm quyền khi người dùng mở hoặc tải kết quả. Minh xác nhận Core có dữ liệu trong `jobs` và đề xuất Core phát `workspace_id`, `job_id`, `requested_by`, `attempt`, `status` và `kind` sau khi lưu trạng thái cuối `SUCCEEDED` hoặc `FAILED` của đúng lượt chạy. Hợp đồng đề xuất này là từ Core Job sang Notification. Sự kiện worker hiện chưa đủ các trường đó. Với slide hoặc video, nếu đã tạo file thì kèm `deck_id` khi có. Nếu job lỗi trước khi tạo file, dùng `job_id` để mở chi tiết lỗi. Minh đề xuất lưu `job_id` và `attempt` trong Notification bằng migration mới và đặt khóa duy nhất theo `(workspace_id, user_id, job_id, attempt)`. [Xác nhận của Tuấn](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10209) · [Xác nhận của Minh](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10213)

**Phiên bản Wiki và dẫn nguồn.** Hải Đăng xác nhận Learning lưu `page_id` và `version` của từng trang khi tạo bài. Ví dụ, `quiz-1` vẫn dùng `sql-join@7` khi Wiki đã có phiên bản `8`. `wiki_citations` gắn các đoạn tài liệu gốc với cả revision. Mỗi câu Quiz cần dẫn về một đoạn gốc hỗ trợ câu hỏi và đáp án, tương ứng `source_id` và `chunk_key` bắt buộc trong V4. Phản hồi Feynman có thể dẫn tới trang Wiki và revision, kèm câu trích nếu có. [Xác nhận revision của Hải Đăng](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10223) · [Góp ý của Nguyên về Quiz](https://github.com/KnowPathAI/knowpath-ai/pull/55#pullrequestreview-6543720091)

**Hướng chọn đoạn gốc cho Quiz đã được Khoa chọn để đối chiếu.** Core lấy revision đã khóa cùng các đoạn được ghi trong `wiki_citations` mà Lan có quyền đọc. Ví dụ, đoạn `src-sql / chunk-4` của `sql-join@7` nói LEFT JOIN giữ mọi dòng phía trái. AI nhận cả trang và các đoạn kèm mã, rồi trả mã đoạn và trích dẫn cho từng câu. Learning đối chiếu cấu trúc và căn cứ của đáp án. Trước khi lưu, Core kiểm cặp `source_id`, `chunk_key` nằm trong tập đã cấp, thuộc đúng revision và người học vẫn còn quyền. Nếu trích dẫn sai, đoạn không hỗ trợ đáp án hoặc có nhiều đáp án đúng, loại câu và thử sinh lại từ nguồn phù hợp. Nếu vẫn thiếu câu hợp lệ thì báo lỗi tạo bài. Khi mở nguồn, Core kiểm quyền hiện tại. Nếu đoạn đã mất, báo không còn bằng chứng gốc. Hải Đăng và Minh cần xác nhận cách lấy lại đúng đoạn lịch sử và xử lý khi nguồn đã đổi.

**Đầu ra AI.** Nguyên xác nhận đầu ra Quiz gồm câu hỏi, đáp án, giải thích và tham chiếu nguồn. Feynman trả các ý đúng, thiếu, sai hoặc `unverifiable` nếu thiếu căn cứ, kèm tham chiếu Wiki. Gateway hiện trả nội dung, tên model và số token. Nguyên đề xuất thêm tùy chọn JSON/schema dùng chung. Learning thiết kế schema và kiểm tra cấu trúc, tham chiếu nguồn trước khi Core ghi kết quả. [Xác nhận của Nguyên](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10224)

| Khi AI lỗi | Cách xử lý đề xuất cho luồng đồng bộ | Trạng thái sau lỗi |
|---|---|---|
| Timeout | Core trả HTTP `504` và mã `llm_timeout` hiện có ở Gateway | Không ghi câu hỏi hoặc kết quả chấm thành công. Có thể giữ bài người dùng đã nộp để chấm lại. Không cập nhật mức thành thạo hoặc hồ sơ |
| Thiếu trường hoặc sai schema | Core trả HTTP `502` và mã `ai_invalid_response` cần bổ sung vào hợp đồng | Giữ nguyên mức thành thạo và hồ sơ. Kết quả không hợp lệ không được ghi như đã chấm thành công |

Nếu luồng chạy bằng job nền, ghi trạng thái lỗi và lý do vào job. Các mã HTTP trên là phương án đã đối chiếu cho bước thiết kế hợp đồng.

### Tình huống cần phân tích

**Ca mẫu.** Trang `sql-join@7` giải thích cách giữ mọi dòng của bảng bên trái khi dữ liệu bên phải có thể thiếu. Lan có lịch ôn riêng cho `card-1`. Bước 1 đã `COMPLETED` và bước 2 đang `LOCKED`. Ba lượt Quiz hợp lệ trước đó cho trang `sql-join` có điểm **60, 70, 70**, tương ứng mức thành thạo **66,67/100** trong ví dụ. Trong `attempt-1`, Lan chọn `INNER JOIN` ở câu 2, trong khi đáp án là `LEFT JOIN`.

**Trước và sau khi chấm.** Trước khi nộp, Web chỉ có câu hỏi và lựa chọn. Khi chấm, `core/learning` đọc đáp án đã lưu, ghi câu trả lời của Lan và điểm bài làm, rồi cung cấp kết quả đã chấm làm bằng chứng cho Learner Memory. Bằng chứng mô tả kết quả trên một câu hỏi và revision cụ thể. Nhận định trong hồ sơ, chẳng hạn “Lan chưa phân biệt được hai loại JOIN”, là một suy luận có thể được sửa.

| Bước | Trước khi xử lý | Sau khi xử lý |
|---|---|---|
| Chấm Quiz ngày 27/12 | `attempt-1`, câu 2 chọn `INNER JOIN`. Mức thành thạo `sql-join` là 66,67. `card-1` đến hạn lúc 08:00 ngày 29/12 | Core/Learning lưu câu 2 sai, điểm lượt minh họa 0 và sự kiện `QUIZ`. Learning cập nhật `page_mastery` thành `(60 + 70 + 70 + 0) / 4 = 50`. Bước 2 vẫn `LOCKED`. Web gợi ý `card-1`, hạn vẫn là 08:00 ngày 29/12 |
| Ôn `card-1` lúc 08:00 ngày 28/12 | Lan mở thẻ và đánh giá mức `1` sau khi xem đáp án | `card_reviews` ghi mức `1` và hạn tiếp theo. Learning tính lịch FSRS và cập nhật `card_schedules`. Trong ca giả định, hạn mới là 08:10 ngày 28/12 |
| Quét lịch đến hạn | Hai lần quét cùng thấy `card-1` của Lan đến hạn lúc 08:10 | Theo phương án chống trùng, Notification tạo một `REVIEW_DUE` cho hạn này |

Điểm `0` là đầu ra giả định của cả lượt Quiz để theo dấu dữ liệu, không chỉ là điểm của câu 2. Cách lấy trung bình dùng để minh họa trước và sau. Quy tắc chọn lượt hợp lệ, số câu tối thiểu và cách tính lượt làm lại cần chốt trước khi triển khai. Các mốc giờ cũng là dữ liệu giả định. Việc tính và đánh giá lịch thực tế thuộc SCRUM-322.

**Cách tìm thẻ trong ca mẫu.** Câu 2 của `quiz-1` và `card-1` cùng trỏ đến trang `sql-join`, revision `7`, trong `ws-db` theo các trường `page_id` và `version` ở V4. Giả định `card-1` là thẻ duy nhất trong ca mẫu thỏa điều kiện nguồn và Lan có quyền ôn. Learning dùng liên kết này để đưa thẻ vào gợi ý. Cách chọn khi có nhiều thẻ cùng nguồn nằm ngoài ca mẫu này.

**Lịch ôn và mức thành thạo.** `card_schedules.due_at` trả lời khi nào Lan nên ôn lại một thẻ cụ thể. `page_mastery.mastery` là điểm trên thang 0–100 theo người học và trang. `study_steps` lưu ngưỡng `mastery_threshold` và trạng thái bước, gồm `LOCKED`, `AVAILABLE`, `COMPLETED`.

**Mở khóa bước học.** Trong ca mẫu, bước 1 học trang `sql-join`, bước 2 học trang `join-aggregation`. Bước 2 đang `LOCKED` và lưu ngưỡng 70/100. Ca này giả định Learning lấy `page_mastery` của Lan trên trang `sql-join` của bước 1 để xét ngưỡng, đồng thời kiểm quyền đọc `join-aggregation` của bước 2. V5 lưu điểm theo người và trang, ngưỡng theo bước. Cách chọn trang làm điều kiện là giả định của ví dụ, cần chốt khi thiết kế luồng mở khóa.

| Bước 1 | Mức thành thạo của Lan trên `sql-join` | Quyền đọc `join-aggregation` | Trạng thái bước 2 |
|---|---|---|---|
| `COMPLETED` | 70/100 | Còn quyền | Chuyển sang `AVAILABLE` |
| `AVAILABLE` | 75/100 | Còn quyền | Vẫn `LOCKED` |
| `COMPLETED` | 69/100 | Còn quyền | Vẫn `LOCKED` |
| `COMPLETED` | 75/100 | Đã mất quyền | Vẫn `LOCKED`, trả lỗi quyền khi truy cập trang |

**Khi nào một bước thành `COMPLETED`.** Trong ví dụ đối chiếu, xét một bước `STUDY` đang `AVAILABLE` với ngưỡng hoàn thành minh họa 70/100. Sau khi lưu kết quả Quiz hợp lệ, Core/Learning cập nhật `page_mastery` của trang thuộc bước đó. Learning chuyển bước thành `COMPLETED` khi đủ bằng chứng từ các câu khác nhau, điểm thành thạo đạt ngưỡng và quyền đọc còn hiệu lực. Ví dụ, nếu đã đủ bằng chứng riêng biệt và lượt Quiz mới đạt 100, mức thành thạo tăng từ 66,67 lên 75 và bước đang học đủ điều kiện hoàn thành. Learning xét riêng điều kiện mở bước kế tiếp. Nếu Lan chỉ có một câu trắc nghiệm đúng, Learning lưu điểm và phản hồi, còn bước giữ trạng thái hiện tại do thiếu bằng chứng. Với lượt sai trong ca chính, bước 1 đã hoàn thành từ trước và bước 2 vẫn khóa. Số câu tối thiểu, cách xử lý khi điểm giảm sau khi hoàn thành và tiêu chí của bước `REVIEW` còn mở.

#### Luồng tạo và chấm Quiz

Lan là VIEWER trong `ws-db`. Nếu Lan đọc được `sql-join@7`, `core` cho phép tạo `quiz-1` cá nhân. Nếu quyền đọc trang bị thu hồi trước khi tạo Quiz, `core` từ chối và dừng trước bước gửi nội dung cho AI.

```mermaid
flowchart TD
    W[Web gửi mục tiêu và trang Wiki] --> C{Core kiểm quyền trang và thao tác}
    C -->|Bị từ chối| X[Core trả lỗi, chưa tạo Quiz]
    C -->|Được phép| S[Learning lấy đúng revision Wiki và các đoạn gốc được phép đọc]
    S --> A[AI sinh câu hỏi và đáp án]
    A -->|Timeout hoặc lỗi| F[Core trả lỗi, chưa tạo Quiz]
    A -->|Có kết quả| Z{Đáp án có căn cứ và mã đoạn hợp lệ}
    Z -->|Không| F
    Z -->|Có| Q[Core lưu Quiz và trả câu hỏi đã lọc đáp án]
    Q --> N[Lan nộp bài attempt-1]
    N --> P{Core kiểm người làm và workspace}
    P -->|Bị từ chối| B[Core trả lỗi, giữ nguyên kết quả]
    P -->|Được phép| R{Loại câu hỏi}
    R -->|Trắc nghiệm| U[Learning đối chiếu đáp án đã lưu]
    R -->|Tự luận ngắn| V[AI chấm theo ngữ cảnh do Core cung cấp]
    U --> G[Learning lưu bài làm và câu trả lời đã chấm]
    V -->|Hợp lệ| G
    V -->|Lỗi| Y[Core trả lỗi chấm, chưa phát bằng chứng đã chấm]
    G --> U1[Learning cập nhật mức thành thạo và xét trạng thái bước]
    G --> M[Learner Memory nhận bằng chứng câu 2 trả lời sai]
    G --> T[Web gợi ý ôn thẻ cùng chủ đề, giữ lịch hiện tại]
```

#### Luồng Flashcard và Feynman

- **Flashcard.** Trước lượt ôn, Learning đọc thẻ và `card_schedules` của Lan. Khi Lan gửi rating `1`, `core` kiểm người học và thẻ, rồi ghi `card_reviews` cùng hạn tiếp theo trong `card_schedules`. Notification dùng hạn đến ôn. Nếu rating ngoài khoảng `1–4`, Learning từ chối lượt ghi và giữ hạn cũ theo ràng buộc V4.
- **Feynman.** Trước khi chấm, Learning có phần giải thích của Lan và nội dung `sql-join@7`. `core` kiểm quyền và chuyển ngữ cảnh chấm sang `ai`. Sau khi kiểm tra phản hồi, Core lưu phiên và phản hồi trong `feynman_sessions`, rồi cung cấp kết quả đã chấm làm bằng chứng. Một ý `unverifiable` là phần chưa đủ căn cứ để chấm trong phản hồi hợp lệ. Khi toàn bộ phản hồi bị lỗi hoặc sai schema, Core giữ trạng thái chưa chấm thành công và giữ nguyên mức thành thạo, hồ sơ.

```mermaid
flowchart TD
    C[Lan mở thẻ được gợi ý và gửi đánh giá] --> D{Learning kiểm quyền và mức đánh giá}
    D -->|Bị từ chối hoặc dữ liệu sai| E[Core trả lỗi và giữ lịch cũ]
    D -->|Hợp lệ| F[Learning ghi lượt ôn và hạn mới]
    F --> G[Notification đọc lịch đến hạn]
    G --> S{Hạn còn khớp và người nhận còn quyền}
    S -->|Không| T[Bỏ qua lần nhắc]
    S -->|Có| H[Notification ghi thông báo với khóa duy nhất trong một giao dịch]
    H -->|Mã đã tồn tại| I[Bỏ qua lần quét lặp]
    H -->|Giao dịch thành công| J[Tạo thông báo REVIEW_DUE cho Lan]
    H -->|Lỗi lưu| R[Hủy giao dịch, cho phép quét lại]
    K[Lan nộp phần giải thích Feynman] --> L{Core kiểm quyền trang và phiên}
    L -->|Bị từ chối| M[Core trả lỗi quyền]
    L -->|Được phép| N[AI chấm theo tiêu chí và revision]
    N -->|Lỗi| O[Core trả lỗi, chưa có phản hồi đã chấm]
    N -->|Hợp lệ| P[Learning lưu phiên và chuyển bằng chứng]
```

#### Sửa suy luận và xử lý nhắc trùng

- **Sửa suy luận.** Ví dụ Lan đọc nhầm đề, và bản tóm tắt suy ra rằng Lan chưa hiểu LEFT JOIN. Bản ghi bài làm vẫn là bằng chứng Lan đã chọn INNER JOIN ở lượt đó. Khi Lan yêu cầu sửa nhận định, Learning kiểm quyền sở hữu fact trong `ws-db`, sửa hoặc xóa fact rồi tính lại `learner_profiles` theo thiết kế CSDL. Ràng buộc V5 giữ liên kết bằng chứng trong cùng người học và workspace.
- **Kiểm quyền hồ sơ.** Lan xem và sửa được hồ sơ của mình khi còn là thành viên `ws-db`. Workspace kiểm membership ở mỗi yêu cầu nên nếu Lan bị gỡ, API Learning từ chối ngay. Người quản trị workspace cũng bị từ chối khi xem hồ sơ của Lan qua API Learning. Tuấn đề xuất giữ hồ sơ để Lan có thể tiếp tục tiến độ nếu được mời lại. Chính sách lưu giữ sau khi gỡ thành viên sẽ chốt khi làm LLD. [Xác nhận của Tuấn](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10219)
- **Chống nhắc trùng trong app.** Notification dùng người nhận, workspace, thẻ và hạn ôn gốc làm mã nhận diện một lần nhắc `REVIEW_DUE`. Hai lần quét cùng thấy `lan / ws-db / card-1 / 28-12 08:10` thì cùng dùng một mã và chỉ tạo một thông báo. Nếu Lan ôn thẻ và hạn mới là `29-12 08:00`, mã mới cho phép tạo thông báo khi đến hạn.
- **Nơi lưu và trạng thái sau lỗi.** Minh đồng ý ghi một dòng trong `notifications` bằng một giao dịch của Core. Phương án triển khai là thêm `card_id` và `original_due_at` (`timestamptz`) bằng migration mới, yêu cầu đủ bốn giá trị và đặt chỉ mục duy nhất trên `(user_id, workspace_id, card_id, original_due_at)` cho `REVIEW_DUE`. Lấy `original_due_at` từ `card_schedules.due_at` của kỳ đang xét. Ngay trước khi ghi, kiểm tra lại hạn và quyền người nhận. `ON CONFLICT DO NOTHING` bỏ qua lượt quét trùng, còn lỗi ghi cho phép lượt sau thử lại. Giữ dòng đã đọc để tránh nhắc lại. Nếu cần xóa thông báo trước khi kỳ kết thúc, Minh đề xuất lưu khóa ở bảng riêng trong cùng giao dịch. V7 hiện chưa có hai cột và chỉ mục mới. [Xác nhận của Minh](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10220)

Ví dụ giả định hồ sơ đang có nhận định `fact-1` dẫn về lượt làm sai `event-1`. Lan giải thích mình đọc nhầm đề và chọn xóa nhận định đó. Bảng dưới đây dùng cùng `lan`, `ws-db` và `attempt-1` để theo dõi dữ liệu trước và sau thao tác.

| Nơi lưu | Trước khi Lan sửa hồ sơ | Sau khi Lan xóa nhận định |
|---|---|---|
| `quiz_answers` và `learning_events` | `attempt-1`, câu 2 chọn `INNER JOIN` và được chấm sai. `event-1` ghi bằng chứng `QUIZ`, trang `sql-join` và tham chiếu lượt làm trong `details` | Giữ câu trả lời, kết quả chấm và `event-1` |
| `learner_facts` | `fact-1` nhận định “Lan chưa phân biệt được hai loại JOIN”, với `evidence_id = event-1` | Xóa `fact-1` theo yêu cầu của Lan |
| `learner_profiles` | Bản tóm tắt còn nhận định từ `fact-1` | Learning tính lại từ các nhận định còn hiệu lực. Bản tóm tắt bỏ nhận định dựa trên `fact-1` |

### Phác thảo các chức năng liên quan

Các hàng dưới đây là phương án để nhóm đối chiếu trước khi làm LLD. Quyền đã được xác nhận trong bảng trên vẫn áp dụng.

Khoa thống nhất đề xuất phụ trách dữ liệu và giao diện tiến độ trong Study Space. Hải Đăng phụ trách hiển thị Graph và nhận mức thành thạo từ Learning. Tuấn phụ trách lưu cài đặt người học qua Auth. Learning dùng mục tiêu và ngày đích, còn Notification quản lý kênh gửi và gửi lời nhắc theo giờ ôn. Ranh giới này chờ Hải Đăng và Tuấn xác nhận.

| Chức năng | Dữ liệu vào và bên cung cấp | Dữ liệu ra và bên dùng | Quyền và bên cần đối chiếu |
|---|---|---|---|
| Coach / tạo và điều chỉnh lộ trình | Người học nhập mục tiêu và ngày đích. Wiki/Graph cung cấp trang được phép đọc và liên kết. Learning cung cấp mức thành thạo, hồ sơ và lịch ôn | Đề xuất chuỗi trang trong `study_paths` và `study_steps`. Coach dùng bằng chứng còn hiệu lực để chọn bài Quiz hoặc gợi ý ôn khái niệm yếu, có thể chèn bước `REVIEW` khi thẻ sắp đến hạn | Core kiểm chủ lộ trình và quyền đọc từng trang. V5 lưu một trang mỗi bước và thứ tự theo `position`. Khoa đối chiếu với Hải Đăng về liên kết dùng để xếp trang, và với Nguyên về đầu ra AI. Cần chốt ai đặt ngưỡng, khi nào chèn ôn và có cần nhánh hay không |
| Learning / tạo và sửa Flashcard | Người học chọn trang hoặc cụm được phép đọc. Wiki cung cấp revision đã khóa và đoạn liên quan. AI đề xuất mặt trước và mặt sau | Learning kiểm tra, lưu deck và thẻ cùng revision. Đề xuất cho người học sửa thẻ cá nhân do mình tạo. Khi Wiki có bản mới, thẻ cũ vẫn gắn nguồn cũ. Người học có thể tạo thẻ mới từ bản mới | Core kiểm quyền đọc nguồn và quyền sở hữu thẻ khi sửa. Khoa và Tuấn cần xác nhận quyền tạo và sửa, kể cả vai trò VIEWER. Khoa và Hải Đăng đối chiếu khi revision cũ hoặc đoạn gốc không còn đọc được. Cần chốt khi nào sửa nội dung làm đổi lịch ôn |
| Learning / bảng tiến độ | Learning đọc `page_mastery`, kết quả Quiz, lịch và lượt ôn, trạng thái lộ trình | Study Space hiển thị tiến độ từng trang, lịch sử ôn, kết quả Quiz và tình trạng lộ trình của người học | Khoa phụ trách dữ liệu và giao diện tiến độ trong Study Space. Đề xuất chỉ chủ dữ liệu còn quyền workspace được xem. Tuấn đối chiếu quyền truy cập nếu bổ sung màn hình tiến độ |
| Graph / chế độ học | Graph cung cấp node và cạnh Wiki. Learning cung cấp mức thành thạo của người học đối với các trang được phép đọc | Graph hiển thị lớp phủ cá nhân, ví dụ màu theo mức thành thạo và đánh dấu trang nên ôn | Hải Đăng phụ trách Graph, Khoa phụ trách dữ liệu Learning. Đề xuất Core chỉ trả lớp phủ của chính người gọi và bỏ node đã mất quyền. Hai bên cần chốt trường dữ liệu và cách biểu diễn khi chưa có điểm |
| Cài đặt người học | Chủ tài khoản cập nhật mục tiêu, ngày thi, giờ ôn và kênh thông báo. Auth cung cấp `learner_preferences`, Notification đọc cấu hình kênh | Learning dùng mục tiêu và ngày đích để gợi ý lộ trình. Notification dùng giờ ôn và kênh để gửi lời nhắc. Web hiển thị các giá trị của chính người dùng | Tuấn phụ trách Auth và Khoa phụ trách Logic Learning/Notification. Đề xuất mỗi module đọc đúng các trường đã cấp. Hai bên cần chốt nơi người học sửa cấu hình và cách tách preference khỏi địa chỉ gửi theo kênh |

### Các ca cần đối chiếu trước triển khai

| Câu hỏi của reviewer | Hướng xử lý đề xuất và phần cần chốt |
|---|---|
| Sinh Quiz từ cả cụm trang | Lọc trang còn quyền, giữ revision từng trang và chọn trang liên quan mục tiêu. Ví dụ, cụm JOIN có `sql-join` và `join-aggregation`, nhưng bài nhập môn ưu tiên trang giải thích phép nối. Khoa và Hải Đăng chốt cách xếp trang. Khoa và Nguyên chốt số câu theo cấu hình, độ phủ và hành vi khi nguồn chỉ đủ ít câu |
| Điểm từng phần của câu tự luận và khiếu nại | Dùng rubric có ý bắt buộc và điểm từng ý. Ví dụ, giữ dòng trái và nhận ra cột bên phải là `NULL` là hai ý chấm riêng. Trả phản hồi cùng căn cứ để người học báo chấm sai. Giữ bài gốc và chỉ cập nhật điểm, mastery và hồ sơ sau khi có kết quả chấm lại đã được xác nhận. Khoa và Nguyên chốt thang điểm, ai xét yêu cầu và luồng chấm lại |
| Phát hiện đáp án AI sai | Kiểm đáp án, giải thích và đoạn trích trước khi lưu. Trắc nghiệm phải có một đáp án đúng theo đoạn. Nếu không đủ căn cứ thì loại câu hoặc sinh lại. Sau khi bài đã phát hành, người học có thể báo sai. Khoa và Nguyên chốt cách tạm ẩn, sửa hoặc vô hiệu kết quả của câu sai |
| Đoán đúng và làm lại cùng Quiz | Khoa chọn hướng cần bằng chứng từ nhiều câu khác nhau trước khi mở khóa. Một câu trắc nghiệm đúng ghi điểm và phản hồi. Learning vẫn lưu lịch sử làm lại cùng bộ câu, còn các lượt đó không cộng dồn như bằng chứng mới. Khoa và Nguyên chốt số câu tối thiểu, cách nhận diện bộ câu và cách chọn điểm đưa vào mastery |
| Nhận định đã xóa có xuất hiện lại không | Theo hướng SCRUM-306, đề xuất giữ dấu chặn cho nhận định người học đã xóa và loại khỏi hồ sơ, kể cả khi kết quả tổng hợp cũ về muộn. V5 chưa có nơi lưu dấu. Khoa và Minh chốt cách lưu, phạm vi dấu và điều kiện đánh giá lại khi có bằng chứng mới |
| Khi nào tạo nhận định hoặc coi là đã khắc phục | Đề xuất thử quy tắc của SCRUM-306, hai lượt liên tiếp cùng lỗi hoặc thiếu trên một tiêu chí để tạo nhận định, hai lượt đúng để xem xét đã khắc phục. Một lần sai vẫn tạo sự kiện và phản hồi. Khoa và Nguyên chốt cách khớp tiêu chí giữa các lượt và mức bằng chứng cần thiết |
| Bấm gửi lượt Flashcard hai lần | Đề xuất Core nhận mã lượt ôn do Web tạo, dùng lại mã khi gửi lại và ghi lượt ôn cùng lịch mới trong một giao dịch. Gửi lại cùng mã trả kết quả đã ghi. Lượt ôn mới dùng mã mới. Khóa hiện tại dựa trên `reviewed_at` nên cần đối chiếu thêm với Minh về nơi lưu mã và xử lý lượt đến đồng thời |

## Phần B — Nghiên cứu và đề xuất

Lan học `sql-join@7` trong `ws-db`. Learning dùng câu Quiz để ghi bằng chứng và cập nhật mức thành thạo, dùng lượt ôn Flashcard để tính hạn ôn, rồi chuyển hạn cho Notification. Feynman bổ sung bằng chứng về ý Lan hiểu hoặc còn thiếu khi tự giải thích. Bảng mô phỏng bên dưới ghi toàn bộ đầu vào cần để tính lại. Phần A đã được merge vào `dev` qua PR #55 và được dùng để đối chiếu luồng. [Phần A](#phần-a--phân-tích-module) · [PR #55](https://github.com/KnowPathAI/knowpath-ai/pull/55) · [Spec SCRUM-322](../../specs/learning/scrum-322-adaptive-learning-research.md) · [Nghiên cứu SCRUM-306](../memory-feynman.md)

### So sánh phương án

| Quyết định | Phương án A | Phương án B | Cùng tiêu chí so sánh | Lựa chọn, giới hạn và dự phòng |
|---|---|---|---|---|
| Tạo câu hỏi | Chọn mục tiêu và đoạn Wiki, xác định đáp án có căn cứ, rồi sinh câu hỏi và phương án nhiễu | Sinh câu hỏi và đáp án trực tiếp từ toàn trang | Bám mục tiêu, có một đáp án đúng, truy được nguồn, chi phí kiểm tra | Chọn A để rà được câu hỏi và từng phương án. Có thể bỏ sót kiến thức tổng hợp từ nhiều đoạn. Nếu thiếu căn cứ hoặc có hai đáp án hợp lý, loại câu hoặc sinh lại từ đoạn phù hợp. |
| Đánh giá Feynman | Chấm từng ý theo rubric, trích câu của Lan và dẫn đoạn Wiki | Nhận xét và chấm tổng thể cả lời giải thích | Nhất quán, giải thích được điểm, chi phí biên soạn và kiểm tra | Chọn A để Lan biết cần sửa ý nào. Rubric cần được hiệu chỉnh khi nội dung đổi. Nếu thiếu căn cứ để chấm một ý, giữ bài nộp, báo ý đó chưa chấm được và có thể chấm lại. |
| Ước lượng mastery | Mỗi lượt Quiz đã chấm đóng góp một điểm cho mỗi trang có câu hỏi thuộc lượt đó. Lấy trung bình tối đa năm điểm theo trang gần nhất. | Bayesian Knowledge Tracing (BKT) theo kỹ năng | Dữ liệu cần có, khả năng giải thích, phản ứng với bài mới và rủi ro đoán đúng | Chọn A cho dữ liệu hiện có. Hiển thị số lượt, coi mẫu nhỏ là tín hiệu còn yếu và dùng trạng thái chưa có dữ liệu khi chưa chấm lượt nào. BKT cập nhật xác suất biết kỹ năng sau quan sát đúng/sai, có tham số cho đoán đúng và trả lời nhầm. Chỉ đánh giá BKT khi có nhãn kỹ năng và đủ chuỗi trả lời. |
| Ghi nhận định trong hồ sơ | Lưu từng sự kiện, tạo nhận định khi hai lượt liên tiếp cùng lỗi trên cùng tiêu chí | Tạo nhận định ngay sau một kết quả thiếu hoặc sai | Độ nhạy, tác động của một lượt bất thường, khả năng truy vết | Chọn A theo đề xuất SCRUM-306 để giảm ảnh hưởng của lần đọc nhầm hoặc chấm sai. Phát hiện chậm hơn. Trong lúc chờ thêm bằng chứng, vẫn phản hồi ngay ở cấp lượt học và cho người học xem nguồn của nhận định đã có. |
| Gợi ý bước tiếp theo | Xét mức thành thạo, trạng thái bước trước và quyền đọc. Ưu tiên ôn khái niệm vừa sai khi dưới ngưỡng | Đi theo một lộ trình cố định sau khi hoàn thành bước trước | Đáp ứng điểm yếu, dự đoán được, điều kiện mở khóa và lượng dữ liệu | Chọn A để ca sai có hành động ôn cụ thể. Mẫu Quiz ít và không phủ đủ chủ đề có thể làm gợi ý thiếu ổn định. Khi chưa có bằng chứng đạt ngưỡng, gợi ý luyện tập tại bước hiện tại. |
| Tính hạn ôn | FSRS dùng độ khó, độ bền và thời gian đã qua để ước tính khả năng nhớ lại, cập nhật trạng thái theo rating | SM-2 dùng số lượt trong chuỗi, khoảng trước và hệ số dễ do điểm tự đánh giá cập nhật | Dữ liệu cần có, độ đơn giản, khớp với CSDL và khả năng so sánh dự báo | Dùng FSRS theo HLD, bắt đầu với bộ tham số mặc định khi ít lượt. SM-2 là mốc đơn giản để tính đối chiếu. Khi tính lịch mới thất bại, giữ lịch đã lưu và thử lại thao tác, tránh ghi một lượt ôn thiếu hạn tương ứng. |
| Nhắc ôn | Quét lịch đến hạn và ghi một nhắc in-app theo khóa người, workspace, thẻ và hạn | Hẹn một job riêng cho từng hạn, hủy hoặc thay job khi ôn lại | Độ trễ, xử lý hạn đổi, chạy lại và chống trùng | Chọn A để đọc hạn đang có trong CSDL khi quét. Thông báo có thể trễ theo nhịp quét. Lần quét sau xử lý lại nếu lần trước lỗi. Ràng buộc duy nhất theo hạn là đề xuất cho LLD, cần đối chiếu với V7. |

### Rubric Feynman cho LEFT JOIN

Đề nghị Lan giải thích bằng lời của mình với ví dụ bảng khách hàng và bảng đơn hàng. Trong ví dụ giả định, Lan nói “LEFT JOIN giữ mọi khách hàng và nối đơn theo mã khách hàng”.

| Tiêu chí theo `sql-join@7` | Nhãn minh họa | Căn cứ từ lời giải thích |
|---|---|---|
| Giữ mọi dòng phía khách hàng | Đúng | “giữ mọi khách hàng” |
| Ghép dòng phía đơn hàng khi điều kiện nối khớp | Đúng | “nối đơn theo mã khách hàng” |
| Cột phía đơn hàng là `NULL` khi khách hàng không có dòng khớp | Thiếu | Câu trả lời chưa mô tả cột bên phải trong trường hợp không khớp |

AI hỏi tiếp “Khách chưa từng mua hàng sẽ có giá trị gì ở cột mã đơn?”. Nếu Lan khẳng định khách đó biến mất thì gắn nhãn **Sai** và chỉ ra mâu thuẫn với ý giữ toàn bộ phía trái. Nếu thiếu đoạn Wiki cần để xác minh một ý, báo **Chưa chấm được**, giữ bài nộp để xử lý lại và chỉ dùng phần đã xác nhận làm bằng chứng. Nhãn **Thiếu** dành cho ý có thể chấm nhưng người học đã bỏ qua. Ghi lượt đã chấm trong Learning và truy nhận định về sự kiện gốc. Ví dụ trên góp một bằng chứng về ý `NULL`. Ca mô phỏng bắt buộc bên dưới vẫn dùng hai lượt Quiz và Flashcard. [Tổng quan về tự giải thích, DOI](https://doi.org/10.1007/s10648-018-9434-x) · [Bản PDF](https://gwern.net/doc/psychology/spaced-repetition/2018-bisra.pdf) · [TeachYou](https://hcirxiv.org/2025.chi.559/) · [Nghiên cứu chấm theo rubric](https://ieeexplore.ieee.org/document/11189329/)

### Tích hợp với dữ liệu hiện có

- **Learning và Wiki.** Core kiểm quyền, khóa trang và revision rồi cung cấp ngữ cảnh cho AI. Câu hỏi cần đáp án, giải thích và nguồn đối chiếu. V4 yêu cầu `source_id` và `chunk_key` ở `quiz_questions`. Nếu chưa phân giải được tham chiếu theo hợp đồng Wiki, Core cần có đường xử lý lỗi trước khi lưu câu hỏi. Core đối chiếu đáp án Quiz lựa chọn với bản đã lưu. [Thiết kế CSDL](../../db/design.md) · [Xác nhận revision](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10223)
- **Learning và Learner Memory.** Core lưu bài đã chấm, ghi `learning_events` và cập nhật `page_mastery` theo dữ liệu Quiz. `learner_facts.evidence_id` giữ liên kết bằng chứng cùng người học và workspace. `learner_profiles` dùng nhận định còn hiệu lực. Lượt Flashcard tự đánh giá và kết quả Feynman được đọc theo loại bằng chứng của chúng. [HLD](../../hld.md) · [Ba lớp bộ nhớ của SCRUM-306](../memory-feynman.md)
- **Learning và Notification.** Core ghi `card_reviews.next_due_at` cùng hạn mới trong `card_schedules`. Trước khi tạo `REVIEW_DUE`, Notification kiểm tra lại hạn hiện tại và quyền người nhận. Lượt quét lại cùng hạn dùng cùng khóa. Phần dưới đề xuất cách lưu chung với thông báo job và lời mời. [Xác nhận của Minh](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10220)

#### Đơn vị tính mastery và cách đếm lượt

Một đơn vị tính là **một lượt Quiz hợp lệ cho một trang**. Lọc `quiz_attempts` theo workspace và người học, chỉ lấy lượt đã nộp và đã chấm xong. Nối với `quiz_answers` bằng workspace, Quiz và ID lượt. Đối chiếu `quiz_questions` bằng workspace, Quiz và vị trí câu để xác định `page_id` và revision của từng câu. Với mỗi trang trong lượt, lấy trung bình các điểm câu hỏi thuộc trang đó. Ví dụ, hai câu của `sql-join` được 80 và 60, một câu ở trang khác được 100, thì lượt đó đóng góp **70** cho `sql-join` và **100** cho trang còn lại. Điểm tổng `quiz_attempts.score` vẫn dùng cho tổng kết bài Quiz.

Với mỗi người, workspace và trang, chọn tối đa năm điểm theo lượt gần nhất theo `submitted_at` rồi tính trung bình. Nếu câu thuộc trang vẫn chờ chấm hoặc chưa có điểm hợp lệ, lượt đó chưa đóng góp cho trang. Câu đã được chấm 0 vẫn được tính. Số lượt hiển thị là số lượt khác nhau trong tập đã chọn, lấy từ phép nối trên tại Core. `page_mastery` lưu giá trị tổng hợp và thời điểm cập nhật. [V4 — Quiz và câu trả lời](../../../services/core/src/main/resources/db/migration/V4__quizzes_and_flashcards.sql) · [V5 — Mức thành thạo](../../../services/core/src/main/resources/db/migration/V5__learning_and_memory.sql)

#### Đề xuất dùng chung khóa chống trùng trong Notification

Đề xuất của Minh về khóa theo workspace, người nhận, job và lượt chạy xác định đúng một lần báo kết quả job. Phần A đề xuất thêm cột định danh riêng cho nhắc ôn. Phần B đề xuất cho LLD một cách lưu chung là mã hóa bộ trường của từng loại sự kiện trong cột `dedup_key` nullable của `notifications`. Cách lưu chung giữ định danh nghiệp vụ của cả nhắc ôn và job. Thêm cột bằng migration mới ở Core vì V7 đã merge. Dùng chỉ mục duy nhất cho các khóa khác null. Core tạo khóa bằng định dạng có tiền tố và bộ trường cố định, chuẩn hóa thời điểm UTC theo giá trị đã lưu. Các thông báo chưa áp dụng cơ chế này có thể giữ khóa null.

| Loại thông báo | Thành phần khóa | Khi nào tạo dòng mới |
|---|---|---|
| `REVIEW_DUE` | `review_due`, workspace, người nhận, thẻ, hạn ôn gốc | Khi có hạn ôn khác cho cùng thẻ. |
| Kết quả job | `job_result`, workspace, người nhận, `job_id`, `attempt` | Khi người dùng chạy lại thành lượt mới. Hai trạng thái cuối dùng chung tiền tố để bảo đảm một thông báo cho mỗi lượt. |
| `INVITATION` trong app | `invitation`, workspace, người nhận, `invitation_id` | Khi tạo lời mời mới. Gửi lại email cho cùng lời mời là luồng riêng, vẫn kiểm tra hiệu lực theo K1. Với người chưa có tài khoản, K1 dùng email. |

Ghi thông báo và khóa trong cùng một giao dịch. Nếu hai lần xử lý đụng cùng khóa đã ghi, giữ dòng cũ. Khi đánh dấu đã đọc, giữ khóa trên dòng hiện có. Đây là đề xuất thiết kế để Minh đối chiếu ở LLD. [V7 — Notifications](../../../services/core/src/main/resources/db/migration/V7__notifications_and_admin.sql) · [Phương án kết quả job của Minh](https://github.com/KnowPathAI/knowpath-ai/blob/1fe69fdc54ea19cd559b1663c02a64fcb468efae/docs/research/sprint-1/01-minh.md) · [K1 — Lời mời](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10209)

#### Quyền và vòng đời dữ liệu học

VIEWER được tạo và làm Quiz cá nhân, ôn Flashcard cá nhân và thực hiện Feynman cá nhân trên trang Wiki mình có quyền đọc. Core kiểm tra membership, quyền đọc trang và chủ sở hữu của lượt học khi thao tác. Qua API Learning, chỉ chủ hồ sơ còn là thành viên workspace được xem và sửa hồ sơ của mình. OWNER và ADMIN cũng bị từ chối khi gọi API này để xem hồ sơ người khác. Khi bị gỡ khỏi workspace, quyền truy cập qua Learning chấm dứt ngay. [Phần A](#phần-a--phân-tích-module) · [Xác nhận của Tuấn về Quiz và hồ sơ](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10219)

**Phương án Khoa đã xác nhận cho vòng review.** Khi gỡ Lan khỏi `ws-db`, giữ `learning_events`, `learner_facts`, `learner_profiles` và `page_mastery` trong phạm vi cũ để cùng tài khoản có thể tiếp tục nếu được mời lại. Trong thời gian không là thành viên, chặn truy cập, gợi ý cá nhân và nhắc ôn cho Lan trong workspace đó. Khi Lan tự xóa tài khoản, xóa dữ liệu học gắn với tài khoản ở mọi workspace. Core cần chặn phát sinh dữ liệu mới, dọn các bản ghi phụ thuộc trước bằng chứng gốc, rồi xử lý các tham chiếu tới tài khoản. Tuấn đối chiếu chính sách khi review lại. LLD cần chốt thời hạn lưu sau khi gỡ thành viên và cơ chế dọn dữ liệu khi xóa tài khoản. [V5 — Liên kết hồ sơ và bằng chứng](../../../services/core/src/main/resources/db/migration/V5__learning_and_memory.sql) · [Câu hỏi còn mở trong spec](../../specs/learning/scrum-322-adaptive-learning-research.md#6-câu-hỏi-còn-mở)

### Dữ liệu và cách đánh giá

| Cần biết | Dữ liệu và cách kiểm | Chỉ số dự kiến |
|---|---|---|
| Câu Quiz có dùng được và chấm Feynman có đáng tin? | Cho người rà câu đánh dấu mục tiêu, đáp án, phương án nhiễu và đoạn Wiki. Với Feynman, cho người chấm gắn nhãn từng ý trên cùng đề, rubric và revision, gồm cả câu trả lời thiếu và câu đúng được diễn đạt khác. | Tỷ lệ câu có duy nhất một đáp án đúng và có nguồn hỗ trợ. Bảng nhầm lẫn, tỷ lệ khớp theo nhãn rubric và tỷ lệ chưa chấm được. |
| FSRS dự báo xác suất nhớ tốt đến đâu? | Thu thẻ, thời điểm, rating và phiên bản scheduler. Dùng lịch sử cũ để khớp hoặc chọn tham số và lượt sau để đánh giá. Nếu đưa SM-2 vào phép đo xác suất, cần công bố riêng quy tắc chuyển đầu ra của nó sang xác suất. | Log loss, sai số hiệu chuẩn theo nhóm xác suất và số lượt kiểm tra. Theo dõi độ khớp riêng cho người có ít lượt. |
| Người học còn nhớ và phải ôn bao nhiêu? | Cho người học trả lời trước khi thấy đáp án tại mốc 7 và 30 ngày đã định trước. Ghi kết quả, thời điểm, nhóm lịch ôn, số lượt ôn và tỷ lệ tham gia bài kiểm tra. Khi so hai lịch, dùng cùng cách đặt câu và cùng mốc đo. | Tỷ lệ trả lời đúng trên số lượt đã kiểm tra, tỷ lệ tham gia và số lượt ôn mỗi người. Có thể thêm câu vận dụng cùng khái niệm để xem khả năng áp dụng. |
| Gợi ý và nhắc có vận hành đúng? | Dùng dữ liệu mô phỏng thử hai mức mastery, mất quyền đọc, hai lần quét cùng hạn và thay hạn sau khi ôn. Khi có triển khai, ghi hạn, thời điểm gửi và kết quả xử lý theo mã nhắc. | Số nhắc trùng trên mỗi hạn, độ trễ từ hạn đến lúc thông báo và số trường hợp mở sai điều kiện. |

Hai mốc 7 và 30 ngày là lựa chọn cho kế hoạch đánh giá của KnowPath. Benchmark công khai về dự báo xác suất và nghiên cứu về học giãn cách cung cấp phương pháp tham khảo. Kết quả của Lan là phép tính mô phỏng. [SRS Benchmark](https://github.com/open-spaced-repetition/srs-benchmark) · [Roediger và Karpicke](https://psychnet.wustl.edu/memory/wp-content/uploads/2018/04/Roediger-Karpicke-2006_PsychSci.pdf) · [Cepeda và cộng sự](https://wixtedlab.ucsd.edu/publications/wixted/Cepeda_et_al_%282006%29.pdf)

### Nguồn và câu hỏi mở

- Sinh bài từ nguồn và giải thích sau trả lời là mẫu tương tác từ [NotebookLM](https://blog.google/innovation-and-ai/models-and-research/google-labs/notebooklm-student-features/) và [DeepTutor](https://deeptutor.info/explore/practice/). Tiêu chí rà câu hỏi và phương án nhiễu dựa vào [tổng quan sinh câu hỏi](https://link.springer.com/article/10.1007/s40593-019-00186-y) và [khảo sát phương án nhiễu](https://aclanthology.org/2024.emnlp-main.799/).
- Độ khó, độ bền, xác suất nhớ lại và công thức trong ca tính lấy từ [đặc tả OSR](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm#fsrs-6), đối chiếu cập nhật sau quên với [py-fsrs](https://github.com/open-spaced-repetition/py-fsrs/blob/main/fsrs/scheduler.py). Khoảng đầu, thang điểm và quy tắc làm tròn của SM-2 lấy từ [SuperMemo](https://www.supermemo.com/en/blog/application-of-a-computer-to-improve-the-results-obtained-in-working-with-the-supermemo-method).
- So sánh mastery theo trang với xác suất theo kỹ năng dựa vào [Corbett và Anderson](https://doi.org/10.1007/BF01099821) và [OATutor](https://hcirxiv.org/2023.chi.877/). Cách tách sự kiện, nhận định và hồ sơ kế thừa [đối chiếu WeKnora trong SCRUM-306](../memory-feynman.md) và tham khảo [DeepTutor](https://arxiv.org/abs/2604.26962).
- Nguyên đã xác nhận các nhóm trường đầu ra và đề xuất xử lý lỗi. Khoa và Nguyên còn chốt schema cụ thể ở LLD. Khoa, Minh và Hải Đăng đối chiếu hợp đồng nguồn bắt buộc của V4, gồm cách xử lý khi chunk gốc thay đổi. Khoa và Minh cần chốt cách lưu khóa Notification, phiên bản và cấu hình ôn trước khi triển khai. [Xác nhận của Nguyên](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10224) · [Đối chiếu phần A](https://github.com/KnowPathAI/knowpath-ai/pull/55) · [Phân tích hợp đồng Wiki trong PR #46](https://github.com/KnowPathAI/knowpath-ai/pull/46)

## Minh chứng nghiên cứu

### Phần A — Sơ đồ và xác nhận phụ thuộc

**Trang xác nhận:** phần A của `docs/research/sprint-1/04-khoa.md`. Link tài liệu trong Evidence trên SCRUM-321 ghim revision của bản gửi review.

**Đối chiếu bốn nhóm câu hỏi:** Nguyên, Hải Đăng, Tuấn và Minh đã phản hồi. Bảng bên dưới ghi ngày, nội dung và liên kết xác nhận. [Bình luận xin xác nhận](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10218)

- [Sơ đồ tạo và chấm Quiz](#luồng-tạo-và-chấm-quiz) thể hiện ca thành công và nhánh lỗi quyền hoặc sinh nội dung.
- [Sơ đồ Flashcard và Feynman](#luồng-flashcard-và-feynman) thể hiện bước cập nhật lịch, nhắc ôn và trạng thái khi chấm lỗi.

| Dữ liệu trao đổi | Bên gửi → bên nhận | Người xác nhận và ngày | Điểm đã thống nhất hoặc còn vướng |
|---|---|---|---|
| Nội dung Wiki và revision | Wiki → Learning | Hải Đăng xác nhận 28/12/2026 | Khóa `page_id`, `version` khi tạo bài, dùng đúng bản khi sinh và chấm. Dẫn tới trang và revision, kèm câu trích nếu có. Tham chiếu đoạn tài liệu gốc theo từng câu còn cần đối chiếu với V4. [Xác nhận](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10223) |
| Câu hỏi sinh từ Wiki và phản hồi chấm Feynman | Learning ↔ AI qua gateway | Nguyên xác nhận 29/12/2026 | Xác nhận nhóm trường đầu ra và nhãn `unverifiable`. Đề xuất `504`/`llm_timeout` khi timeout và `502`/`ai_invalid_response` khi thiếu trường hoặc sai schema. Learning thiết kế schema cụ thể. [Xác nhận](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10224) |
| Sự kiện kết thúc, người tạo và lượt chạy | Job → Notification → Workspace để kiểm quyền | Tuấn và Minh xác nhận 28/12/2026 | Minh xác nhận dữ liệu có trong Core, đề xuất các trường của sự kiện, dùng `job_id` mở lỗi khi chưa có file và lưu khóa chống trùng theo lượt chạy. [Xác nhận K3 của Tuấn](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10209) · [Xác nhận K3 của Minh](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10213) |
| Lời mời workspace và thông tin người nhận | Workspace → Notification | Tuấn xác nhận 28/12/2026 | Notification thử lại theo `invitation_id`. Workspace chỉ cấp link mới khi lời mời còn hiệu lực và vô hiệu hóa link cũ. [Xác nhận K1](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10209) |
| Hạn ôn và dữ liệu nhận diện lần nhắc | Learning → Notification | Minh xác nhận 28/12/2026 | Dùng hạn ôn gốc từ `card_schedules`. Minh đề xuất ghi một dòng `notifications` với khóa duy nhất theo người, workspace, thẻ và hạn ôn. [Xác nhận](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10220) |
| Quyền tạo Quiz cá nhân | Workspace/Wiki → Learning | Tuấn xác nhận 28/12/2026 | VIEWER được tạo Quiz cá nhân từ trang có quyền đọc. [Xác nhận](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10219) |
| Quyền xem và sửa hồ sơ cá nhân | Workspace/Auth → Learning | Tuấn xác nhận 28/12/2026 | Chỉ chủ hồ sơ còn là thành viên workspace được truy cập qua Learning. Workspace kiểm membership ở mỗi yêu cầu. Chính sách lưu giữ hồ sơ khi gỡ thành viên còn mở cho LLD. [Xác nhận](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10219) |

#### Bất đồng cần xử lý

Các phương án dưới đây ghi lại những điểm cần chọn. Hạn là lúc chốt phần LLD tương ứng.

| Vấn đề | Phương án 1 | Phương án 2 | Người quyết định | Hạn và trạng thái |
|---|---|---|---|---|
| Cách gắn đoạn gốc cho từng câu Quiz | Core gửi Wiki và danh sách đoạn của revision qua `wiki_citations`. AI chọn mã đoạn, Core đối chiếu trước khi lưu | Core dùng dịch vụ tìm kiếm để chọn trước các đoạn hỗ trợ, rồi giao AI sinh câu theo tập đã chọn. Vẫn bắt buộc kiểm bằng chứng cấp câu | Khoa, Hải Đăng và Minh | Khoa chọn phương án 1 để đối chiếu. Hải Đăng và Minh xác nhận khả năng mở lại đoạn lịch sử trước khi chốt LLD Learning |
| Hợp đồng đầu ra Quiz/Feynman | Learning truyền schema qua tùy chọn dùng chung của Gateway rồi tự kiểm kết quả | Gateway giữ hợp đồng hiện hành. Learning tự yêu cầu JSON và kiểm tra bằng schema riêng | Khoa và Nguyên | Trước khi chốt LLD Learning/AI. Cần thống nhất trường và mã `ai_invalid_response` |
| Hồ sơ khi gỡ thành viên | Giữ hồ sơ, dừng truy cập ngay và cho phép khôi phục tiến độ khi được mời lại theo đề xuất của Tuấn | Xóa mềm hoặc dọn theo hạn. Workspace phát sự kiện, Learning xử lý hồ sơ | Khoa và Tuấn | Trước khi chốt LLD về vòng đời hồ sơ. Quyền truy cập đã xác nhận, chính sách lưu giữ còn mở |
| Chống ghi đôi một lượt ôn | Gắn mã duy nhất cho lần nộp và ghi lượt ôn cùng cập nhật hạn trong một giao dịch | Khóa lịch và chỉ nhận yêu cầu nếu phiên bản lịch khớp. Khi yêu cầu bị gửi lại, trả trạng thái để Web tải lịch đã cập nhật | Khoa và Minh | Trước khi chốt API ôn Flashcard. Cần thử hai lần gửi đồng thời |

### Phần B — Mô phỏng thủ công

**Mô phỏng — chưa kiểm chứng thực nghiệm.** Mọi điểm, rating, giờ, nội dung đoạn Wiki và trạng thái bắt đầu dưới đây là dữ liệu giả định. Thời gian tính theo giờ Việt Nam (UTC+7). Ca gốc dùng câu trả lời Quiz đúng, ca đối chứng đổi sang câu sai để nối với tình huống của phần A.

- **Nguồn giả định.** `sql-join@7`, đoạn `chunk-4` từ `src-sql` mô tả LEFT JOIN giữ mọi dòng của bảng bên trái. Khi một dòng không có bản ghi khớp bên phải, các cột kết quả ở phía phải là `NULL`. `chunk-4` và `src-sql` là tên minh họa của tham chiếu.
- **Quiz.** Với `customers` ở bên trái và điều kiện nối theo mã khách hàng, dùng phép nối nào để liệt kê mọi khách hàng cùng đơn của họ nếu có, và vẫn liệt kê khách chưa có đơn? Chọn `INNER JOIN`, `LEFT JOIN` hoặc `CROSS JOIN`. Đáp án là `LEFT JOIN`. `INNER JOIN` bỏ khách thiếu đơn. `CROSS JOIN` ghép mỗi khách với mọi đơn.
- **Flashcard.** “Với LEFT JOIN, khách chưa có đơn có xuất hiện trong kết quả không? Cột mã đơn có giá trị gì?”. Đáp án là có, mã đơn là `NULL`. Lan thử nhớ trước khi lật thẻ. Rating `Again` ghi nhận việc Lan không nhớ đủ đáp án.
- **Hồ sơ đầu vào.** Lan là VIEWER còn quyền đọc `sql-join` và `join-aggregation` trong `ws-db`. Bước 1 (`sql-join`) đã `COMPLETED`, bước 2 (`join-aggregation`) đang `LOCKED`. Ca này xét mastery của trang bước 1 với ngưỡng giả định 70/100. Ba lượt Quiz đã nộp và chấm xong trước đó đóng góp ba điểm cho `sql-join` là 60, 70 và 70, mỗi lượt một điểm đã quy về trang. Điểm ban đầu là `200 / 3 ≈ 66,67`. Hồ sơ chưa có nhận định đang hiệu lực về lỗi chọn JOIN này.
- **Lịch và tùy chọn nhắc.** Thẻ mới lúc 08:00 ngày 27/12/2026. Ca dùng lượt `Good` tại mốc đó và lượt `Again` lúc 08:00 ngày 28/12. Phép tính minh họa dùng bước ôn lại 10 phút sau `Again` để minh họa thông báo in-app. Cả hai nhánh Quiz giữ cùng lịch sử thẻ và tùy chọn này.

| Bước | Trạng thái trước và đầu vào | Quy tắc hoặc phép tính | Kết quả sau và giải thích |
|---|---|---|---|
| Khởi tạo lịch dùng chung | Thẻ mới, Lan ôn lúc 08:00 ngày 27/12 và chọn `Good` | FSRS-6 khởi tạo độ bền 2,3065 ngày, làm tròn khoảng ôn thành 2 ngày. SM-2 dùng khoảng đầu 1 ngày. | FSRS đến hạn 08:00 ngày 29/12. SM-2 đối chiếu đến hạn 08:00 ngày 28/12. |
| Chấm Quiz đúng, ngày 27/12 sau lượt ôn đầu | Mastery 66,67, bước 2 `LOCKED`, Lan chọn `LEFT JOIN` | Câu duy nhất được 100, nên điểm cho `sql-join` của cả lượt là 100. `(60 + 70 + 70 + 100) / 4 = 75`. Bước trước đã hoàn thành, đủ ngưỡng và còn quyền đọc. | Ghi bằng chứng Quiz đúng, mastery 75 trên 4 lượt, bước 2 `AVAILABLE` và được gợi ý học tiếp. Hồ sơ chưa có nhận định mới về điểm yếu. Hạn FSRS vẫn 08:00 ngày 29/12. |
| Ôn Flashcard lúc 08:00 ngày 28/12 | Hạn FSRS là 08:00 ngày 29/12. Lan tự ôn sớm và chọn `Again`. | FSRS-6 cập nhật độ bền xuống khoảng 0,5713 ngày. Khoảng dài sau làm tròn là một ngày. Trong ca dùng cấu hình minh họa, scheduler chèn bước ôn lại 10 phút. | Ghi sự kiện ôn và cập nhật hạn đang áp dụng thành 08:10 ngày 28/12. Nếu chọn cấu hình xếp ngay theo khoảng dài, hạn là 08:00 ngày 29/12. Điểm mastery vẫn 75. Rating của thẻ không tạo nhận định về lỗi chọn JOIN. |
| Kiểm tra lịch đến hạn | Tại 08:10, hai lần quét cùng đọc cùng hạn đang áp dụng của Lan | Dùng khóa `lan / ws-db / card-1 / 28-12 08:10` và kiểm quyền người nhận | Theo phương án chống trùng, lần ghi hợp lệ tạo một `REVIEW_DUE`. Lần quét lặp gặp cùng khóa. |
| Chạy lại với Quiz sai | Khôi phục trạng thái trước Quiz, thay duy nhất câu chọn thành `INNER JOIN` | Câu duy nhất được 0, nên điểm cho `sql-join` của cả lượt là 0. `(60 + 70 + 70 + 0) / 4 = 50`. Một lần sai chưa đủ bằng chứng để tạo nhận định lặp lại. | Ghi kết quả sai, mastery 50 trên 4 lượt, bước 2 giữ `LOCKED`. Gợi ý ôn `card-1` liên kết cùng nguồn. Vì giữ cùng đầu vào Flashcard, kết quả xếp lịch và nhắc ở hai bước sau vẫn như ca gốc. |

### Tính lại cùng một lịch sử ôn bằng FSRS-6 và SM-2

**FSRS-6.** Dùng [vector 21 tham số mặc định của OSR](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm#fsrs-6), đánh chỉ số từ 0. Mức nhớ lại mục tiêu của phép tính là 90%. Tắt ngẫu nhiên, bỏ bước học ban đầu của thẻ mới để thấy trực tiếp khoảng dài, làm tròn khoảng dài đến ngày gần nhất với cận dưới một ngày. Chỉ làm tròn giá trị hiển thị giữa các bước.

1. Với `Good = 3`, `S₀ = w₂ = 2,3065` ngày và `D₀ = w₄ − exp(w₅ × (3 − 1)) + 1 ≈ 2,1181`. Độ bền là khoảng mà mô hình dự báo còn 90% khả năng nhớ. Do đó khoảng dài đầu tiên là 2,3065 ngày, làm tròn còn 2 ngày.
2. Sau `t = 1` ngày, đặt `f = 0,9^(−1/w₂₀) − 1 ≈ 0,9803465`. Xác suất nhớ dự báo ngay trước lượt thứ hai là `R = (1 + f × t / S₀)^(−w₂₀) ≈ 0,9468475`. Lan thực tế chọn `Again = 1` trong ca giả định.
3. Cập nhật sau quên. Giá trị dài hạn là `w₁₁ × D₀^(−w₁₂) × ((S₀ + 1)^w₁₃ − 1) × exp(w₁₄ × (1 − R)) ≈ 0,5712992` ngày. Cận theo thành phần ngắn hạn `S₀ / exp(w₁₇ × w₁₈) ≈ 2,1951606`. Dùng giá trị nhỏ hơn làm `S′`. Độ khó mới là `clamp(w₇ × (w₄ − exp(3 × w₅) + 1) + (1 − w₇) × (D₀ + (10 − D₀) × 2 × w₆ / 9), 1, 10) ≈ 7,3945`. [Đặc tả FSRS-6](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm#fsrs-6) · [Mã cập nhật sau quên trong py-fsrs](https://github.com/open-spaced-repetition/py-fsrs/blob/main/fsrs/scheduler.py)
4. Với mục tiêu 90%, khoảng dài chưa làm tròn bằng `S′ ≈ 0,5713` ngày. Làm tròn và áp cận cho một ngày, hạn **08:00 ngày 29/12** tính từ lượt ôn thứ hai. Với cấu hình minh họa `RELEARNING` 10 phút của ca này, hạn trước mắt là **08:10 ngày 28/12**. [Cấu hình bước ôn lại](https://github.com/open-spaced-repetition/py-fsrs#relearning-steps)

**SM-2 gốc.** Cùng hai lượt, giả sử `Good` tương ứng `q = 4` vì Lan nhớ đúng sau khi ngập ngừng, còn `Again` tương ứng `q = 1` vì Lan trả lời sai và nhận ra khi xem đáp án. Đây là ánh xạ của ví dụ. Khởi tạo `EF = 2,5`. Sau lượt đầu, `EF′ = max(1,3, 2,5 + 0,1 − (5 − 4) × (0,08 + (5 − 4) × 0,02)) = 2,5`. Khoảng đầu `I(1) = 1` ngày, hạn **08:00 ngày 28/12**. SM-2 dùng `I(2) = 6` ngày cho chuỗi tiếp tục thành công, sau đó lấy khoảng trước nhân EF và làm tròn lên. Vì lượt hai có `q = 1 < 3`, chuỗi trở về đầu và yêu cầu ôn lại trong ngày vì `q < 4`. Sau lượt ôn lại đạt yêu cầu, dùng khoảng đầu một ngày trở lại. Tài liệu gốc quy định ôn trong ngày, với thời điểm cụ thể do lịch học bố trí. [SM-2 gốc](https://www.supermemo.com/en/blog/application-of-a-computer-to-improve-the-results-obtained-in-working-with-the-supermemo-method)

## Bảo vệ cuối sprint

**Tuấn (reviewer B) chấm toàn bộ 100 điểm** theo [quy trình bảo vệ](00-mau.md#bảo-vệ-cuối-sprint). Nguyên (reviewer A) duyệt phần A và để lại nhận xét trên PR để Tuấn đối chiếu.

### Câu hỏi gợi ý

1. Cùng lịch sử ôn tập, FSRS và SM-2 dựa vào thông tin gì để tính lần ôn tiếp theo?
2. Làm sao phân biệt hiểu bài với đoán đúng?
3. Learner Memory khác lịch sử hội thoại ở điểm nào?

### Biên bản phản biện

Ngày bảo vệ · Người chấm — Tuấn · Link Jira · Phiên bản tài liệu

| Câu hỏi thực tế | Tóm tắt câu trả lời | Nhận xét của reviewer | Việc cần bổ sung và hạn |
|---|---|---|---|
| … | … | … | … |

### Kết quả bảo vệ

- Nhận xét của reviewer A (link PR) — …
- Dán [phiếu chấm chung](00-mau.md#phiếu-chấm) đã điền điểm và minh chứng vào đây sau buổi bảo vệ.
- Giải thích được nguyên lý cốt lõi — …
- Kết luận của reviewer B và hạn bổ sung nếu có — …

Cập nhật [minh chứng trên Jira](00-mau.md#checklist-evidence-trên-jira) cho từng phần.
