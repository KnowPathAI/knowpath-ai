# KPA S12 · Learner memory và chấm Feynman

**Phụ trách** Khoa · **Review** Minh, Nguyên · **Phạm vi** Sprint 0, tuần 1–2 · [SCRUM-306](https://bro73.atlassian.net/browse/SCRUM-306)

S12 đề xuất lưu learner memory theo ba lớp gồm sự kiện học tập, nhận định có bằng chứng và hồ sơ hiện tại. Theo HLD v0.3, Spring Boot sở hữu dữ liệu PostgreSQL và trang wiki. Worker Python nhận job chấm Feynman hoặc tính consolidation, rồi trả kết quả qua RabbitMQ để Spring Boot kiểm tra và lưu. [HLD](../hld.md#4-nguồn-sự-thật-của-dữ-liệu) · [Trang quyết định](./memory-feynman-decisions.md) · [Spike và cách chạy](../../spikes/memory/README.md)

## 1. Bối cảnh KPA và truy vết user story

Đề cương `SP27_TamTTT_KnowPathAI.docx`, mục 3.2, 3.4–3.5 mô tả luồng tài liệu → wiki/graph → học tập có căn cứ. Spring Boot quản lý tài khoản, workspace và hồ sơ học. FastAPI phụ trách các tác vụ AI, trong đó có consolidation. `KnowPathAI_PhanCong_Module.docx`, mục 2.5–2.6, 3.4 và 4, giao Khoa phụ trách luồng học tập F26–F33, Minh phụ trách bảng S03, Nguyên phụ trách HLD và LLM Gateway. F32 thuộc MD8. Các tài liệu nhóm được lưu ngoài monorepo theo README.

| Story | Memory nhận dữ liệu gì | Tính năng dùng kết quả thế nào |
|---|---|---|
| F26 · Learning Overlay | Dùng projection của L3 | Tô node theo mastery 0–1, hiển thị trạng thái chưa có dữ liệu, điểm yếu từ fact đang hiệu lực và đường học hiện tại từ Study Path. |
| F27 · Grounded Quiz | `quiz_item_graded` sau khi điểm đã được lưu, gồm ID bài làm/câu, kết quả, mapping tiêu chí nếu có và `source_passage_id` | Góp dữ liệu mastery và bằng chứng nhận định. Màn hình lịch sử đọc learning records. |
| F28 · Flashcards/FSRS | `flashcard_review_recorded` gồm ID lượt ôn, thẻ, trang và rating Again/Hard/Good/Easy | Dùng cho lịch sử. Lịch, retrievability và thời điểm đến hạn đọc từ FSRS. Rating tự đánh giá không đủ để tạo fact về hiểu sai. |
| F29 · Feynman | `feynman_graded` với kết quả từng tiêu chí, phiên bản rubric/prompt và wiki revision | Phản hồi có citation. Chỉ kết quả chấm đã qua kiểm tra mới gửi sang memory. |
| F30 · Learning Coach | `study_step_completed` để truy vết tiến độ | Dùng fact hiệu lực để ưu tiên nội dung. Mở bước theo điểm quiz đạt ngưỡng của study path (mặc định 80% theo phân công). Chèn bước ôn dựa trên retrievability của FSRS. |
| F31 · Learner Memory | Thay thế hoặc loại sự kiện, sửa hoặc bỏ nhận định, ghi đè hoặc xóa hồ sơ | UI giải thích bằng chứng và cho learner kiểm soát cả ba lớp. Coach đọc trực tiếp phiên bản hiện hành. |
| F32 · Nhắc ôn | Nhận lịch đến hạn từ FSRS và cài đặt kênh/giờ từ F03 | Chống gửi trùng bằng định danh lượt đến hạn theo kênh. Thông báo nạp nguồn, lời mời và wiki lint đi theo module thông báo. |
| F33 · Dashboard | Đọc mastery L3 và các hồ sơ học đã lưu | Lịch sử quiz, ôn và lộ trình lấy từ learning records theo workspace và khoảng ngày. Snapshot hiện tại hiển thị mốc tính. Khi cần mastery ở cuối một khoảng ngày quá khứ, tính từ điểm quiz hợp lệ đến mốc đó. |

## 2. WeKnora làm memory như thế nào

Đối chiếu trên checkout WeKnora 0.9.1, commit `e09481552bd15752d450ca08b167d09a75229f5f`. Các liên kết dưới đây trỏ vào commit đã đọc.

| Cơ chế | WeKnora | Áp dụng ở KPA |
|---|---|---|
| Phạm vi | Memory dài hạn theo workspace của caller và principal, dùng qua nhiều phiên. `ResolveScope` lấy danh tính từ context, kể cả khi agent chạy bằng tenant khác. | Phân vùng mọi bản ghi theo workspace và learner. Workspace Editor/Viewer có quyền xem wiki theo ACL nhưng learner memory chỉ hiện cho chính learner. [Mã scope](https://github.com/Tencent/WeKnora/blob/e09481552bd15752d450ca08b167d09a75229f5f/internal/application/service/memory/scope.go) |
| Thu nhận | Có chế độ explicit và auto. Auto xếp job trên các đoạn transcript, theo dõi cursor của từng session và gọi model để quyết định giữ nhận định nào. | Dùng sự kiện có cấu trúc từ quiz, flashcard, Feynman và study path. Bài chat tự do và số lần hỏi chưa đủ để tạo nhận định năng lực. Vẫn dùng job nền, checkpoint và retry. [Extraction](https://github.com/Tencent/WeKnora/blob/e09481552bd15752d450ca08b167d09a75229f5f/internal/application/service/memory/extract.go) · [Cursor migration](https://github.com/Tencent/WeKnora/blob/e09481552bd15752d450ca08b167d09a75229f5f/migrations/versioned/000094_memory_consistency.up.sql) |
| Nhận định và nguồn gốc | `memory_items` có loại, nội dung, trạng thái và trường nguồn session/message. Khi gộp mục trùng, mã consolidation ghi lại nguồn của mục chính. Có luồng supersede, archive và tombstone chống tạo lại mục đã quên. | Dùng bảng liên kết nhiều fact–nhiều event, phân biệt bằng chứng hỗ trợ với bằng chứng khắc phục. Áp dụng dấu chặn tối thiểu và version của scope để lần xử lý cũ không làm sống lại dữ liệu đã xóa. [Schema](https://github.com/Tencent/WeKnora/blob/e09481552bd15752d450ca08b167d09a75229f5f/migrations/versioned/000084_memory.up.sql) · [Consolidation](https://github.com/Tencent/WeKnora/blob/e09481552bd15752d450ca08b167d09a75229f5f/internal/application/service/memory/consolidate.go) |
| Đọc lại và kiểm soát | Recall chọn nhóm memory thường trực và các mục liên quan câu hỏi theo ngân sách, có tùy chọn semantic recall. API cá nhân có list, sửa/xóa, confirm/reject và export. | Dùng projection có cấu trúc theo trang, trạng thái fact và ID bằng chứng. Coach truy vấn theo mục tiêu của lộ trình. Việc lọc và xếp hạng không cần embeddings cho baseline. [Recall service](https://github.com/Tencent/WeKnora/blob/e09481552bd15752d450ca08b167d09a75229f5f/internal/application/service/memory/service.go) · [Routes](https://github.com/Tencent/WeKnora/blob/e09481552bd15752d450ca08b167d09a75229f5f/internal/router/routes_memory.go) |
| Wiki | Wiki có `source_refs` và revision theo page/version. Mã công cụ xác minh ID nguồn trong phạm vi truy cập và lấy thông tin nguồn từ server. | Feynman nhận đoạn trích từ revision đã khóa. Ứng dụng tra citation ID về page/revision/anchor từ dữ liệu server. [Wiki types](https://github.com/Tencent/WeKnora/blob/e09481552bd15752d450ca08b167d09a75229f5f/internal/types/wiki_page.go) · [Xác minh nguồn wiki](https://github.com/Tencent/WeKnora/blob/e09481552bd15752d450ca08b167d09a75229f5f/internal/agent/tools/wiki_source_refs.go) |

**Open Learner Model.** Bull và Kay trình bày SMILI như một khung thiết kế giao diện cho learner model. Áp dụng vào F31, learner thấy nhận định, lý do và hoạt động liên quan, rồi có thể sửa hoặc xóa. Khi sửa, hệ thống hiển thị rõ nguồn là learner và giữ riêng phần bằng chứng máy đã dùng. [Bull & Kay, 2016](https://link.springer.com/article/10.1007/s40593-015-0090-8)

**Knowledge tracing.** Corbett và Anderson cập nhật ước lượng mức nắm vững theo từng kỹ năng từ thao tác có quan sát. S12 mượn cách gắn quan sát với kỹ năng và giữ trình tự thời gian. Baseline hai lượt và điểm quiz gần đây là quy tắc sản phẩm. Chỉ số mastery của baseline chưa được hiệu chuẩn thành xác suất nắm vững. [Corbett & Anderson, 1994](https://link.springer.com/article/10.1007/BF01099821)

**Tự giải thích.** Chi và cộng sự phân tích cách người học tự giải thích khi nghiên cứu ví dụ mẫu. KPA dùng tự giải thích để phát hiện ý thiếu và hiểu sai trên wiki đã chọn. [Chi và cộng sự, 1989](https://www.sciencedirect.com/science/article/pii/0364021389900025)

## 3. Ba lớp memory và bảng đề xuất cho S03

Đối chiếu với migration V5 trên nhánh S03 tại commit `9cad9d6` và PR #24 đang review. V5 đã có `learning_events`, `learner_facts`, `learner_profiles`, `page_mastery` và `feynman_sessions`, đều thuộc core/learning. Bảng dưới đây ghi phần dùng lại và phần đề xuất bổ sung. [S03 PR #24](https://github.com/KnowPathAI/knowpath-ai/pull/24) · [Migration V5](https://github.com/KnowPathAI/knowpath-ai/blob/9cad9d6abe1657cfc01d74348b01bcb195e530cb/services/core/src/main/resources/db/migration/V5__learning_and_memory.sql)

Phạm vi memory là `(workspace_id, user_id)`. Spike dùng `learner_id` và `concept_id` trong fixture, tương ứng với `user_id` và `page_id` trong S03. Dùng ID trang thay cho slug. Tiêu chí có `criterion_id` và `criterion_version`. Khi thay đổi ý nghĩa của tiêu chí, tăng version. Lần chấm giữ riêng revision wiki để truy vết nguồn.

| Lớp / bảng | Phần dùng lại từ S03 | Đề xuất cần Minh duyệt |
|---|---|---|
| L1 · `learning_events` | PK `(workspace_id, user_id, id)`, `page_id`, `kind`, `details`, `occurred_at` | Thêm `producer`, `idempotency_key`, `source_record_id`, `ingested_at`, `payload_version` và `replaces_event_id` tùy chọn. Unique theo scope + producer + idempotency key. FK cùng scope cho sự kiện bị thay thế. Index theo source record và theo trang/thời gian. |
| L2 · `learner_facts` | `id`, `statement`, `evidence_id` bắt buộc, FK tới event cùng workspace và user | Bổ sung `page_id`, `criterion_id`, `criterion_version`, `gap_label`, `status`, `rule_version`. Unique theo scope + trang + tiêu chí + version. `evidence_id` là event hỗ trợ chính. Quy tắc hai lượt là ngưỡng nhận định định tính. Nếu cần lưu fact của S12 theo V5, Minh chốt cho phép `confidence` null khi chưa hiệu chuẩn. |
| L2 · `learner_fact_evidence` | Bảng bổ sung | PK scope + fact ID + event ID. Hai FK cùng scope. `role` nhận `supports` hoặc `resolves`. Index ngược theo event để xử lý xóa. Core kiểm tra trang và tiêu chí khớp và gộp `evidence_id` vào danh sách API. Bảng nối chỉ chứa event bổ sung. |
| L3 · `learner_profiles` | Một hồ sơ cho mỗi scope | Bổ sung `computed_version`. `summary` có thể tạo từ dữ liệu có cấu trúc và fact hiệu lực. Mục tiêu học và kênh thông báo lấy từ F03. |
| L3 · `page_mastery` | PK scope + `page_id`, điểm 0–100 | Thêm `quiz_sample_size` và `last_assessed_at` nếu phục vụ giải thích. API F26 đổi sang 0–1. Chưa có điểm hợp lệ thì trả `null` từ trạng thái thiếu hàng. |
| Kiểm soát · `learner_memory_state` | Bảng bổ sung | PK scope. `enabled`, `accept_from`, `input_version`, `reset_epoch`, `last_applied_version`. Core khóa hàng scope khi ghi hoặc nhận kết quả nền. |
| Kiểm soát · `learner_memory_overrides` | Bảng bổ sung | PK theo scope + đích override. Lưu loại thao tác, các trường được phép sửa và thời điểm. Dấu chặn sau xóa giữ khóa logic để tránh tạo lại fact từ lịch sử. |
| F29 · `feynman_sessions` | FK `(workspace_id, page_id, version)` tới wiki revision, cùng `explanation` và `feedback` | Chốt trạng thái phiên chấm và tham chiếu job với K1.4. Core lưu prompt/model version và tham chiếu passage trong feedback để truy vết. |

Core dùng FK `learner_facts.evidence_id` để bảo đảm luôn có ít nhất một event hỗ trợ cùng scope ở mức DB. Khi lưu kết quả worker, core kiểm tra event chính và bổ sung thuộc đúng tập đầu vào còn hiệu lực, đúng trang, tiêu chí và vai trò. Khi xóa event, core vô hiệu hóa fact bị ảnh hưởng trong cùng giao dịch và tính lại từ lịch sử còn hiệu lực. Fact vẫn còn đủ bằng chứng có thể được tạo lại từ tập hợp mới. Mọi bảng do core/learning ghi. Cơ chế ghi ý định gửi job cùng giao dịch và phát lại sau lỗi publish sẽ dùng thiết kế chung của K1.4.

**Payload tối thiểu.** Quiz lưu attempt/item, điểm theo trang nếu có, `source_passage_id` và đánh giá cho tiêu chí đã ánh xạ. Feynman lưu attempt, page/revision, rubric/prompt/model version và mảng `{criterion_id, criterion_version, label, citation_id}`. Review lưu card/review ID và rating. Study path lưu path/step ID và kết quả chuyển bước. Nội dung đầy đủ của bài làm và feedback nằm trong learning record có quyền truy cập. Khi người học mở bằng chứng, core trả bản tóm tắt và liên kết tới hồ sơ nguồn được phép xem.

**Quyền sửa và xóa.** Bình thường event log chỉ thêm mới. Khi sửa một sự kiện, core tạo event thay thế và lọc event gốc khỏi lần tính mới. Sửa event đã được chấm phải đi qua nghiệp vụ nguồn và kích hoạt chấm lại. Luồng xóa của learner, tài khoản và workspace có thể xóa event. Core xóa hoặc loại nguồn tái phát theo cùng nghiệp vụ và dùng định danh chặn tối thiểu khi còn nguy cơ replay.

Khi learner sửa fact, override ghi nhận nội dung hoặc trạng thái do họ chỉnh. UI hiển thị nhãn `learner_override` cạnh phần bằng chứng gốc. Điểm quiz tiếp tục lấy từ hồ sơ chấm quiz. Khi learner xóa fact, core loại nhận định khỏi coach ngay và giữ dấu chặn cho khóa đó.

Learner có thể sửa tùy chọn cá nhân hóa hoặc xóa snapshot profile. Profile bị xóa khỏi kết quả coach cho tới khi learner bật tạo lại. Khi xóa toàn bộ memory trong workspace, core dọn dữ liệu dẫn xuất, làm mất hiệu lực cache và tăng epoch để loại job cũ. Nghiệp vụ F27/F28 quản lý lịch sử riêng. Khi learner bật lại memory, core chỉ tiếp nhận sự kiện mới cho memory.

## 4. API đề xuất

Tiền tố API public `/api/v1/workspaces/{workspaceId}`. Core lấy user từ phiên đăng nhập và xác minh quyền trong workspace. Danh sách phân trang theo `PageResponse`. Phản hồi memory kèm phiên bản qua `ETag` và `memory_version`. Sửa hoặc xóa gửi `If-Match`, trả `412` nếu phiên bản không còn khớp. ID bên ngoài scope trả `404`. Lỗi theo mẫu `application/problem+json`. [Quy tắc API của repo](../rules/coding-rules.md#38-api)

| Phương thức và route | Hành vi |
|---|---|
| Ghi event qua service method của core | Quiz, review và kết quả Feynman đã xác thực ghi learning event cùng giao dịch với bản ghi nghiệp vụ. Idempotency key trùng payload dùng lại bản ghi cũ. Payload khác với cùng key là xung đột. |
| `GET /me/memory/events`, `GET /me/memory/events/{id}` | Lịch sử/bằng chứng còn hiệu lực và dữ liệu truy vết learner được xem. Hỗ trợ lọc concept, kind, thời gian. |
| `POST /me/memory/events/{id}/corrections`, `DELETE /me/memory/events/{id}` | Yêu cầu sửa qua event thay thế hoặc xóa. Trả phiên bản hiệu lực sau khi vô hiệu hóa dữ liệu cũ. |
| `GET /me/memory/facts`, `GET /me/memory/facts/{id}/evidence` | Fact theo concept/trạng thái và danh sách event theo role. |
| `PATCH /me/memory/facts/{id}`, `DELETE /me/memory/facts/{id}` | Sửa được các trường cho phép hoặc bỏ fact và đặt dấu chặn. Áp dụng ngay khi transaction commit. |
| `GET /me/memory/profile`, `PATCH /me/memory/profile`, `DELETE /me/memory/profile` | Đọc snapshot có trạng thái `ready/recomputing/disabled`, sửa lựa chọn cá nhân hóa hoặc xóa/tắt snapshot. Learner có thể bật tạo lại qua `PATCH`. Overlay dùng cùng projection. |
| `DELETE /me/memory` | Xóa memory ở workspace hiện tại, tăng epoch. UI yêu cầu xác nhận trong luồng F31. |
| `POST /feynman-sessions`, `GET /feynman-sessions/{id}` | Tạo lần luyện với `pageId` và bài làm. Trả kết quả theo trạng thái `pending/graded/insufficient_evidence/failed`. Core chốt wiki revision và gửi job. |

**Trao đổi qua RabbitMQ.** Tên message dưới đây là đề xuất cho K1.4. `job.learning.feynman-grade` mang ID job/lượt chạy, scope, session ID, revision, rubric, trích đoạn và bài làm. Worker trả `event.learning.feynman-graded` cùng ID job/lượt chạy và kết quả. `job.learning.memory-consolidate` mang scope, `jobId`, `attempt`, epoch, input/rule version và snapshot các sự kiện hiệu lực. Worker trả `event.learning.memory-consolidated` cùng thông tin định danh và mảng fact, evidence, dữ liệu projection. Core đối chiếu với job đã lưu, kiểm tra kết quả và ghi trong một giao dịch. Job lỗi hết retry phát `event.job.failed`. Job nền dùng provider do hệ thống cấu hình.

OpenAPI chính thức và schema message nằm ở bước API contract và K1.4. [Quy ước contract trong repo](../api/README.md)

## 5. Quy tắc consolidation

1. Core nhận event theo scope, gán khóa chống trùng và lưu phiên bản payload. Event đến muộn kể cả có `occurred_at` cũ vẫn làm tăng `input_version`. Core lọc sự kiện đã bị thay thế, bị xóa hoặc nằm trước mốc reset, rồi gửi tập còn hiệu lực cho worker.
2. Mỗi lượt làm có khóa theo scope, trang, loại hoạt động và ID nguồn. Chấm lại thay toàn bộ kết quả cũ, giữ thời điểm làm bài gốc `activity_occurred_at`. Sắp thứ tự lượt làm theo thời điểm đó và khóa hoạt động. Quiz và Feynman chỉ so chung khi đã ánh xạ đúng tiêu chí và version. Flashcard đi vào lịch sử. Nhãn `unverifiable` ngắt chuỗi trong baseline và bị loại khỏi evidence.
3. Hai hoạt động liên tiếp cùng đánh giá `missing` hoặc cùng đánh giá `incorrect` tạo/cập nhật một fact active với đúng các event trong chuỗi. Hai hoạt động liên tiếp `correct` sau đó giải quyết fact, giữ bằng chứng gốc và thêm event role `resolves`. Một kết quả mới trái chiều đơn lẻ chưa đổi trạng thái. Sau khi resolved, hai kết quả thiếu hoặc sai liên tiếp có thể kích hoạt lại cùng khóa fact. Dấu chặn của learner được áp dụng ở bước publish.
4. Baseline L3 lấy trung bình điểm chuẩn hóa của tối đa năm lượt quiz hợp lệ gần nhất có điểm theo trang, mỗi lượt một điểm. Không dữ liệu thì mastery = null, UI hiển thị chưa có dữ liệu. Với cụm, F33 lấy trung bình các trang có điểm và trả độ phủ `số trang có điểm / tổng số trang`. Fact active tạo tín hiệu ưu tiên ôn. Coach vẫn kiểm tra điều kiện mở khóa F30 trên kết quả quiz và lịch ôn trên FSRS.
5. Core nhận kết quả qua RabbitMQ, khóa scope và chỉ áp dụng khi job, lượt chạy, epoch, input version và rule version khớp. Event giao lại sau khi đã ghi được xác nhận mà không ghi lần nữa. Core bỏ kết quả cũ và lên lịch phiên bản mới nhất qua cơ chế publish của K1.4. Khi hết retry, worker phát `event.job.failed` để core đánh dấu lỗi và đưa message vào DLQ theo HLD.
6. Khi learner sửa hoặc xóa, core cập nhật override, đánh dấu snapshot liên quan cần tính lại và làm dữ liệu cũ mất hiệu lực trong transaction. Coach join fact theo trạng thái hiệu lực và kiểm tra `memory_version` trước khi sử dụng hoặc lưu kế hoạch mới. Khi đang tính lại, coach dùng phần còn hiệu lực hoặc trả trạng thái đang tính, tránh dùng snapshot cũ. Với xóa/sửa nguồn, lọc hoặc gỡ ngay fact liên quan và xây lại từ sự kiện còn hiệu lực.

## 6. Feynman rubric và hợp đồng chấm

Spring lấy wiki revision hiện hành theo quyền truy cập rồi khóa revision cho attempt. FastAPI nhận bộ tiêu chí ngắn được duyệt hoặc xác thực từ revision cùng các passage liên quan. Mỗi tiêu chí là một ý kiểm tra được, có ID/version và ID đoạn được cấp trước. Khi mở phản hồi, server giải citation ID thành trang, revision và heading/anchor. Nếu bản gốc bị gỡ hoặc quyền bị thu hồi, UI báo nguồn không còn truy cập được.

| Nhãn | Điều kiện | Phản hồi |
|---|---|---|
| Đúng · `correct` | Trình bày đủ tiêu chí theo wiki, chấp nhận cách diễn đạt tương đương | Trích nguyên văn đoạn learner đã viết và dẫn wiki. |
| Thiếu · `missing` | Wiki có ý cần đánh giá nhưng người học bỏ sót hoặc mới nêu một phần | Nêu ý cần bổ sung và dẫn wiki. |
| Sai · `incorrect` | Có khẳng định trái với wiki. Mâu thuẫn được ưu tiên trên cùng tiêu chí | Trích đúng ý sai của learner, hướng dẫn sửa và dẫn wiki. |
| Chưa đủ căn cứ · `unverifiable` | Wiki thiếu, mâu thuẫn hoặc chưa hỗ trợ được tiêu chí | Báo cần căn cứ, dùng citation rỗng. Loại khỏi chỉ số và evidence. |

Kết quả hiện ba nhóm Đúng/Thiếu/Sai và hiển thị riêng tiêu chí chưa đủ căn cứ. Trạng thái cả bài là `insufficient_evidence` nếu mọi tiêu chí đều chưa đánh giá được. Backend xác thực JSON, bảo đảm mỗi criterion xuất hiện đúng một lần, xác minh citation thuộc đúng passage/revision, trích dẫn người học là chuỗi con nguyên văn và whitelist các giá trị được ghi vào event. Chuỗi người học và nội dung wiki được coi là dữ liệu trong prompt. Sai schema/trích dẫn có thể thử chấm lại một lần, sau đó trả lỗi có thể thử lại và bỏ kết quả khỏi memory. Kiểm tra máy đảm bảo cấu trúc và vị trí trích dẫn. Việc nội dung có thực sự hỗ trợ nhãn cần review ngữ nghĩa trên bộ eval.

**Prompt và chạy thử.** S12 dùng wiki tiếng Việt viết tay phù hợp kế hoạch mock của MD4 và mẫu tìm kiếm nhị phân gồm ba tiêu chí. Ba bài thử gồm đủ ý, thiếu điều kiện mảng tăng dần, và chọn sai nửa khoảng tìm. Mỗi bài làm được chấm trong một request. Đáp án tham chiếu nằm trong fixture và chỉ đưa cho bộ kiểm tra sau khi model trả lời. [Prompt `s12-v3`](../../prompts/feynman/s12-v3.md) · [Wiki mẫu](../../evals/feynman/wiki-sample.md) · [Đầu vào và đáp án](../../evals/feynman/feynman-cases.json) · [Kết quả](../../evals/feynman/s12-results.json)

Các lượt thử ban đầu trên cùng bộ mẫu cho thấy Qwen3-4B đôi lúc dùng câu wiki làm câu của người học hoặc chấm một mâu thuẫn thành ý thiếu. Bộ kiểm tra bắt lỗi trích đoạn, còn đáp án tham chiếu bắt lỗi phân loại. Prompt hiện tại tách rõ bài làm khỏi wiki và thêm hướng dẫn xử lý mâu thuẫn. Thử nghiệm tách từng tiêu chí thành một request với model 4B cho kết quả thấp hơn trên cùng fixture, đồng thời cần chín request thay cho ba. Runner dùng một request cho mỗi bài làm.

| Bài thử | Kết quả Qwen3-8B theo ba tiêu chí | Lý do đối chiếu |
|---|---|---|
| F01 · Lời giải thích đủ ý | Đúng / Đúng / Đúng | Diễn đạt tương đương, dẫn ba đoạn wiki tương ứng. |
| F02 · Bỏ điều kiện đầu vào | Thiếu / Đúng / Đúng | Chỉ ra thiếu điều kiện sắp xếp tăng dần, dẫn đoạn `p1`. |
| F03 · Đảo hướng thu hẹp | Đúng / Đúng / Sai | Trích đúng lời learner và dẫn `p3` để sửa hướng giữ lại. |

**Kết quả S12.** Qwen3-8B Q4_K_M chạy local qua llama.cpp, khớp **3/3 bài và 9/9 nhãn**. Cả chín citation ID và các trích đoạn learner qua xác thực, feedback được đối chiếu thủ công với wiki mẫu. Qwen3-4B cùng prompt v3 khớp 8/9 nhãn và chấm nhầm một ý đúng thành thiếu. Đề xuất dùng 8B làm baseline local. Ba bài cùng một chủ đề kiểm tra hoạt động của prompt, chưa đủ để chọn model production hoặc ước lượng độ chính xác trên dữ liệu thật.

## 7. Nghiệm thu và chuyển sang S03

| Tiêu chí | Dữ liệu review |
|---|---|
| Mọi fact có ít nhất một event | Spike ghi hai fact từ chín sự kiện duy nhất. Cả hai liên kết `E01` và `E08`. Fact đã giải quyết liên kết thêm `E04` và `E05`. Unit test kiểm tra scope, event replay và lần chấm lại. |
| Chạy prompt trên ba ví dụ | Đạt 3/3 bài, 9/9 nhãn có căn cứ khi chạy lại model local. Reviewer có thể kiểm tra lại đầu ra thô, hash prompt/fixture và kết quả chấm ở chế độ offline. [Cách chạy](../../spikes/memory/README.md#verify-the-submission-offline) |
| Minh duyệt bảng để đưa vào S03 | **Chờ Minh duyệt.** Chốt cách giữ event chính theo V5, bảng nối bổ sung, tái sử dụng `page_mastery` và thời điểm cập nhật migration. Nguyên review hợp đồng RabbitMQ và baseline model qua S10. |

Kiểm tra thủ công 30 fact với mục tiêu ≥80% có bằng chứng hỗ trợ là tiêu chí F31 khi module đi vào triển khai. Bản S12 xác minh khả năng truy vết trên dữ liệu mẫu. Mục tiêu độ trễ dashboard, staging và tích hợp Spring/FastAPI sẽ được kiểm thử trên hệ thống KPA khi có các service tương ứng. [Work doc SCRUM-306](../work/scrum-306-memory-feynman.md)
