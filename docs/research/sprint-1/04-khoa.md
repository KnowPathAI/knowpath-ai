# Học tập thích ứng và hồ sơ người học

Khoa · [S1.08 · SCRUM-321](https://bro73.atlassian.net/browse/SCRUM-321) do Nguyên duyệt · [S1.09 · SCRUM-322](https://bro73.atlassian.net/browse/SCRUM-322) do Tuấn duyệt · [Kế hoạch](README.md)

Đối chiếu đủ mục **Việc cần làm** của [phần A](https://bro73.atlassian.net/browse/SCRUM-321) và [phần B](https://bro73.atlassian.net/browse/SCRUM-322). Các gợi ý dưới đây chỉ là điểm bắt đầu.

## Phần A — Phân tích module

Ghi rõ người dùng, mục tiêu, chức năng trong phạm vi và ngoài phạm vi. Tách từng chức năng nếu một module có nhiều luồng.

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| learning | Trang Wiki, mục tiêu học, câu trả lời | Quiz, flashcard, nhận xét Feynman, lịch ôn và lộ trình | Đăng cung cấp Wiki, Nguyên cung cấp gateway |
| learner-memory | Sự kiện học và kết quả đã chấm | Hồ sơ có bằng chứng, mức thành thạo | Tuấn xác nhận phạm vi dữ liệu cá nhân |
| notification | Lịch đến hạn, lời mời hoặc sự kiện job | Thông báo đúng người, trạng thái đã đọc | Minh và Tuấn xác nhận sự kiện đầu vào |

### Dữ liệu và quyền theo chức năng

Mỗi chức năng có một dòng. Dùng dữ liệu giả định có thể theo dõi từ đầu vào đến đầu ra, ghi rõ ai được phép thực hiện và nơi kiểm tra quyền.

| Module / chức năng | Dữ liệu mẫu đầu vào | Đầu ra dự kiến | Điều kiện truy cập và nơi kiểm tra | Khi bị từ chối |
|---|---|---|---|---|
| … | … | … | … | … |

### Tình huống cần phân tích

Theo dấu một lần trả lời sai đến lịch ôn tiếp theo. Xác định dữ liệu nào được ghi vào hồ sơ, cách sửa suy luận sai và cách tránh nhắc trùng.

Bổ sung một ví dụ dữ liệu cụ thể, sơ đồ luồng thành công, một ca lỗi và bên chịu trách nhiệm xử lý. Với mỗi phụ thuộc, ghi người xác nhận và điểm còn bất đồng.

## Phần B — Nghiên cứu và đề xuất

Lan học `sql-join@7` trong `ws-db`. Learning dùng câu Quiz để ghi bằng chứng và cập nhật mức thành thạo, dùng lượt ôn Flashcard để tính hạn ôn, rồi chuyển hạn cho Notification. Feynman bổ sung bằng chứng về ý Lan hiểu hoặc còn thiếu khi tự giải thích. Bảng mô phỏng bên dưới ghi toàn bộ đầu vào cần để tính lại. Hai PR sửa các phần khác nhau trong cùng file. Thứ tự merge dự kiến là phần A (#55) trước, rồi cập nhật nhánh phần B từ `dev` và kiểm tra diff trước khi merge #53. [Phần A trong PR #55](https://github.com/KnowPathAI/knowpath-ai/pull/55) · [Spec SCRUM-322](../../specs/learning/scrum-322-adaptive-learning-research.md) · [Nghiên cứu SCRUM-306](../memory-feynman.md)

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

Đề xuất của Minh về khóa theo workspace, người nhận, job và lượt chạy xác định đúng một lần báo kết quả job. Đề xuất cho LLD là giữ cùng bộ trường đó và mã hóa khóa theo loại sự kiện trong một cột `dedup_key` nullable của `notifications`. Thêm cột bằng migration mới ở Core vì V7 đã merge. Dùng chỉ mục duy nhất cho các khóa khác null. Core tạo khóa bằng định dạng có tiền tố và bộ trường cố định, chuẩn hóa thời điểm UTC theo giá trị đã lưu. Các thông báo chưa áp dụng cơ chế này có thể giữ khóa null.

| Loại thông báo | Thành phần khóa | Khi nào tạo dòng mới |
|---|---|---|
| `REVIEW_DUE` | `review_due`, workspace, người nhận, thẻ, hạn ôn gốc | Khi có hạn ôn khác cho cùng thẻ. |
| Kết quả job | `job_result`, workspace, người nhận, `job_id`, `attempt` | Khi người dùng chạy lại thành lượt mới. Hai trạng thái cuối dùng chung tiền tố để bảo đảm một thông báo cho mỗi lượt. |
| `INVITATION` trong app | `invitation`, workspace, người nhận, `invitation_id` | Khi tạo lời mời mới. Gửi lại email cho cùng lời mời là luồng riêng, vẫn kiểm tra hiệu lực theo K1. Với người chưa có tài khoản, K1 dùng email. |

Ghi thông báo và khóa trong cùng một giao dịch. Nếu hai lần xử lý đụng cùng khóa đã ghi, giữ dòng cũ. Khi đánh dấu đã đọc, giữ khóa trên dòng hiện có. Đây là đề xuất thiết kế để Minh đối chiếu ở LLD. [V7 — Notifications](../../../services/core/src/main/resources/db/migration/V7__notifications_and_admin.sql) · [Phương án kết quả job của Minh](https://github.com/KnowPathAI/knowpath-ai/blob/1fe69fdc54ea19cd559b1663c02a64fcb468efae/docs/research/sprint-1/01-minh.md) · [K1 — Lời mời](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10209)

#### Quyền và vòng đời dữ liệu học

VIEWER được tạo và làm Quiz cá nhân, ôn Flashcard cá nhân và thực hiện Feynman cá nhân trên trang Wiki mình có quyền đọc. Core kiểm tra membership, quyền đọc trang và chủ sở hữu của lượt học khi thao tác. Qua API Learning, chỉ chủ hồ sơ còn là thành viên workspace được xem và sửa hồ sơ của mình. OWNER và ADMIN cũng bị từ chối khi gọi API này để xem hồ sơ người khác. Khi bị gỡ khỏi workspace, quyền truy cập qua Learning chấm dứt ngay. [Phần A trong PR #55](https://github.com/KnowPathAI/knowpath-ai/blob/9f928c046aa07c696cf954a50a3ad3aede98d005/docs/research/sprint-1/04-khoa.md#phần-a--phân-tích-module) · [Xác nhận của Tuấn về Quiz và hồ sơ](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10219)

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

Tự vẽ sơ đồ trong Markdown hoặc nhúng hình. Đánh dấu dữ liệu đi qua từng module, bên kiểm quyền, luồng thành công và một nhánh lỗi. Có thể dẫn tới sơ đồ đã viết ở phần A.

| Dữ liệu trao đổi | Bên gửi → bên nhận | Người xác nhận và ngày | Điểm đã thống nhất hoặc còn vướng |
|---|---|---|---|
| … | … | … | … |

#### Bất đồng cần xử lý

Nếu chưa thống nhất, ghi cả hai đề xuất cho từng vấn đề. Nếu đã thống nhất hết, ghi “Không còn bất đồng” và dẫn tới xác nhận ở bảng trên.

| Phụ thuộc và vấn đề | Đề xuất 1 | Đề xuất 2 | Người quyết định | Hạn xử lý | Kết quả hoặc trạng thái |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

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
