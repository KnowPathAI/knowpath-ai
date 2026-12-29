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
| Learning / tạo Quiz | Web gửi trang được chọn và mục tiêu mẫu “phân biệt INNER JOIN và LEFT JOIN”. Wiki cung cấp nội dung của `sql-join@7` | `ai` trả nội dung để Learning lưu `quiz-1` và nguồn Wiki theo `page_id`, `version`. Web nhận câu hỏi đã lọc đáp án. Cách điền tham chiếu đoạn nguồn bắt buộc ở `quiz_questions` cần đối chiếu với V4 | VIEWER được tạo Quiz cá nhân từ trang mình có quyền đọc. `core` kiểm quyền trên trang Wiki trước khi lấy nội dung cho AI | Dừng trước khi lấy nội dung cho AI hoặc tạo Quiz nếu tài khoản không có quyền đọc trang |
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

**Phiên bản Wiki và dẫn nguồn.** Hải Đăng xác nhận Learning lưu `page_id` và `version` của từng trang khi tạo bài. Khi sinh câu hỏi hoặc chấm bài, Learning dùng đúng bản đã lưu. Ví dụ, `quiz-1` vẫn dựa trên `sql-join@7` khi Wiki đã có phiên bản `8`. Dẫn nguồn hiển thị tới trang Wiki và revision, kèm câu trích nếu có. `wiki_citations` chỉ gắn các đoạn tài liệu gốc với cả revision. V4 vẫn yêu cầu `source_id` và `chunk_key` cho từng câu Quiz, nên cần chốt cách xác định hai trường đó khi Learning chỉ có dẫn nguồn cấp revision. [Xác nhận của Hải Đăng](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10223)

**Đầu ra AI.** Nguyên xác nhận đầu ra Quiz gồm câu hỏi, đáp án, giải thích và tham chiếu nguồn. Feynman trả các ý đúng, thiếu, sai hoặc `unverifiable` nếu thiếu căn cứ, kèm tham chiếu Wiki. Gateway hiện trả nội dung, tên model và số token. Nguyên đề xuất thêm tùy chọn JSON/schema dùng chung. Learning thiết kế schema và kiểm tra cấu trúc, tham chiếu nguồn trước khi Core ghi kết quả. [Xác nhận của Nguyên](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10224)

| Khi AI lỗi | Cách xử lý đề xuất cho luồng đồng bộ | Trạng thái sau lỗi |
|---|---|---|
| Timeout | Core trả HTTP `504` và mã `llm_timeout` hiện có ở Gateway | Không ghi câu hỏi hoặc kết quả chấm thành công. Có thể giữ bài người dùng đã nộp để chấm lại. Không cập nhật mức thành thạo hoặc hồ sơ |
| Thiếu trường hoặc sai schema | Core trả HTTP `502` và mã `ai_invalid_response` cần bổ sung vào hợp đồng | Giữ nguyên mức thành thạo và hồ sơ. Kết quả không hợp lệ không được ghi như đã chấm thành công |

Nếu luồng chạy bằng job nền, ghi trạng thái lỗi và lý do vào job. Các mã HTTP trên là phương án đã đối chiếu cho bước thiết kế hợp đồng.

### Tình huống cần phân tích

**Ca mẫu.** Trang `sql-join@7` giải thích cách giữ mọi dòng của bảng bên trái khi dữ liệu bên phải có thể thiếu. Lan có một lịch ôn riêng cho `card-1`, một mức thành thạo riêng cho trang `sql-join` và một bước tiếp theo đang `LOCKED`. Trong `attempt-1`, Lan chọn `INNER JOIN` ở câu 2, trong khi đáp án là `LEFT JOIN`.

**Trước và sau khi chấm.** Trước khi nộp, Web chỉ có câu hỏi và lựa chọn. Khi chấm, `core/learning` đọc đáp án đã lưu, ghi câu trả lời của Lan và điểm bài làm, rồi cung cấp kết quả đã chấm làm bằng chứng cho Learner Memory. Bằng chứng mô tả kết quả trên một câu hỏi và revision cụ thể. Nhận định trong hồ sơ, chẳng hạn “Lan chưa phân biệt được hai loại JOIN”, là một suy luận có thể được sửa.

| Bước | Trước khi xử lý | Sau khi xử lý |
|---|---|---|
| Chấm Quiz ngày 27/12 | `attempt-1`, câu 2 chọn `INNER JOIN`. `card-1` đến hạn lúc 08:00 ngày 29/12 | Câu 2 được ghi sai, sự kiện `QUIZ` liên kết với `attempt-1` và chủ đề `sql-join`. Web gợi ý ôn `card-1`. Hạn `card-1` vẫn là 08:00 ngày 29/12 |
| Ôn `card-1` lúc 08:00 ngày 28/12 | Lan mở thẻ và đánh giá mức `1` sau khi xem đáp án | `card_reviews` ghi mức `1` và hạn tiếp theo. Learning tính lịch FSRS và cập nhật `card_schedules`. Trong ca giả định, hạn mới là 08:10 ngày 28/12 |
| Quét lịch đến hạn | Hai lần quét cùng thấy `card-1` của Lan đến hạn lúc 08:10 | Theo phương án chống trùng, Notification tạo một `REVIEW_DUE` cho hạn này |

Các mốc giờ là đầu ra giả định để kiểm tra đường đi dữ liệu. Việc tính và đánh giá lịch thực tế thuộc SCRUM-322.

**Cách tìm thẻ trong ca mẫu.** Câu 2 của `quiz-1` và `card-1` cùng trỏ đến trang `sql-join`, revision `7`, trong `ws-db` theo các trường `page_id` và `version` ở V4. Giả định `card-1` là thẻ duy nhất trong ca mẫu thỏa điều kiện nguồn và Lan có quyền ôn. Learning dùng liên kết này để đưa thẻ vào gợi ý. Cách chọn khi có nhiều thẻ cùng nguồn nằm ngoài ca mẫu này.

**Lịch ôn và mức thành thạo.** `card_schedules.due_at` trả lời khi nào Lan nên ôn lại một thẻ cụ thể. `page_mastery.mastery` là điểm trên thang 0–100 theo người học và trang. `study_steps` lưu ngưỡng `mastery_threshold` và trạng thái bước, gồm `LOCKED`, `AVAILABLE`, `COMPLETED`.

**Mở khóa bước học.** Trong ca mẫu, bước 1 học trang `sql-join`, bước 2 học trang `join-aggregation`. Bước 2 đang `LOCKED` và lưu ngưỡng 70/100. Ca này giả định Learning lấy `page_mastery` của Lan trên trang `sql-join` của bước 1 để xét ngưỡng, đồng thời kiểm quyền đọc `join-aggregation` của bước 2. V5 lưu điểm theo người và trang, ngưỡng theo bước. Cách chọn trang làm điều kiện là giả định của ví dụ, cần chốt khi thiết kế luồng mở khóa.

| Bước 1 | Mức thành thạo của Lan trên `sql-join` | Quyền đọc `join-aggregation` | Trạng thái bước 2 |
|---|---|---|---|
| `COMPLETED` | 70/100 | Còn quyền | Chuyển sang `AVAILABLE` |
| `AVAILABLE` | 75/100 | Còn quyền | Vẫn `LOCKED` |
| `COMPLETED` | 69/100 | Còn quyền | Vẫn `LOCKED` |
| `COMPLETED` | 75/100 | Đã mất quyền | Vẫn `LOCKED`, trả lỗi quyền khi truy cập trang |

#### Luồng tạo và chấm Quiz

Lan là VIEWER trong `ws-db`. Nếu Lan đọc được `sql-join@7`, `core` cho phép tạo `quiz-1` cá nhân. Nếu quyền đọc trang bị thu hồi trước khi tạo Quiz, `core` từ chối và dừng trước bước gửi nội dung cho AI.

```mermaid
flowchart TD
    W[Web gửi mục tiêu và trang Wiki] --> C{Core kiểm quyền trang và thao tác}
    C -->|Bị từ chối| X[Core trả lỗi, chưa tạo Quiz]
    C -->|Được phép| S[Learning chốt page_id và version rồi lấy đúng bản Wiki]
    S --> A[AI sinh câu hỏi và đáp án]
    A -->|Timeout hoặc lỗi| F[Core trả lỗi, chưa tạo Quiz]
    A -->|Kết quả hợp lệ| Q[Core lưu Quiz và trả câu hỏi đã lọc đáp án]
    Q --> N[Lan nộp bài attempt-1]
    N --> P{Core kiểm người làm và workspace}
    P -->|Bị từ chối| B[Core trả lỗi, giữ nguyên kết quả]
    P -->|Được phép| R{Loại câu hỏi}
    R -->|Trắc nghiệm| U[Learning đối chiếu đáp án đã lưu]
    R -->|Tự luận ngắn| V[AI chấm theo ngữ cảnh do Core cung cấp]
    U --> G[Learning lưu bài làm và câu trả lời đã chấm]
    V -->|Hợp lệ| G
    V -->|Lỗi| Y[Core trả lỗi chấm, chưa phát bằng chứng đã chấm]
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

## Phần B — Nghiên cứu và đề xuất

Kế thừa [nghiên cứu Memory và Feynman](../memory-feynman.md) và [các quyết định của SCRUM-306](../memory-feynman-decisions.md). So sánh FSRS và SM-2, cách chấm Feynman theo tiêu chí, cập nhật mức thành thạo và lập lịch thông báo. Đề xuất cách đo khả năng ghi nhớ.

| Quyết định | Phương án A | Phương án B | Tiêu chí so sánh | Lựa chọn và lý do | Hạn chế |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Mô tả nguyên lý thuật toán bằng một ví dụ, cách tích hợp với kiến trúc hiện có, rủi ro và phương án dự phòng. Ghi dữ liệu cần dùng, chỉ số và cách đánh giá. Tách kết quả đã kiểm chứng khỏi giả thuyết.

### Nguồn và câu hỏi mở

- Tài liệu gốc, đường dẫn và nhận định được hỗ trợ — …
- Câu hỏi cần chốt, người trả lời và hạn phản hồi — …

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

Khoa, Minh và Hải Đăng cần đối chiếu yêu cầu lưu `source_id`, `chunk_key` trong V4 với mức dẫn nguồn Wiki hiện có trước khi chốt LLD. Khoa và Nguyên cần chốt schema đầu ra, tùy chọn JSON/schema của Gateway và bổ sung mã `ai_invalid_response` vào hợp đồng. Với chính sách giữ hồ sơ khi gỡ thành viên, Tuấn đề xuất giữ nguyên để người được mời lại giữ tiến độ. Nếu nhóm chọn xóa mềm hoặc dọn sau một thời hạn, Learning cần xử lý với sự kiện gỡ thành viên từ Workspace. Khoa và Tuấn đối chiếu trước khi chốt LLD.

### Phần B — Mô phỏng thủ công

Dùng hồ sơ giả định của một người học, một câu Quiz và một Flashcard. Ghi kết quả trước và sau mỗi lượt trả lời, giải thích cách cập nhật mức thành thạo và lịch ôn. Đổi một đáp án đúng thành sai rồi so sánh.

**Ghi rõ “Mô phỏng — chưa kiểm chứng thực nghiệm”** bên cạnh kết quả giả định. Không cần viết code. Người đọc phải có thể lần theo dữ liệu để kiểm tra lập luận.

| Bước | Đầu vào cụ thể | Quy tắc hoặc phép tính | Đầu ra dự kiến | Giải thích |
|---|---|---|---|---|
| 1 | … | … | … | … |
| 2 | … | … | … | … |
| Ca lỗi hoặc thay đổi đầu vào | … | … | … | … |

Đối chiếu [yêu cầu về lập luận và nguồn tham khảo](00-mau.md#phần-b--mô-phỏng-thủ-công) trước khi gửi.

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
