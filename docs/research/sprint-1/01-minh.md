# Nguồn tài liệu và truy xuất

Minh · [S1.02 · SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315) do Nguyên duyệt · [S1.03 · SCRUM-316](https://bro73.atlassian.net/browse/SCRUM-316) do Hải Đăng duyệt · [Kế hoạch](README.md)

Đối chiếu đủ mục **Việc cần làm** của [phần A](https://bro73.atlassian.net/browse/SCRUM-315) và [phần B](https://bro73.atlassian.net/browse/SCRUM-316). Các gợi ý dưới đây chỉ là điểm bắt đầu.

## Phần A — Phân tích module

Người học cần tìm đúng lịch thi và mở lại trang chứng minh câu trả lời. Người quản lý thư viện cần biết file đang ở bước nào, khi nào có thể thử lại và khi nào nguồn ngừng được dùng. Tiêu chí thành công là bấm [1] từ Chat mở đúng PDF, đúng trang và vẫn còn quyền đọc.

PDF là ví dụ xuyên suốt. Phạm vi gồm tài liệu, OCR, phân loại, xử lý nguồn và truy xuất. URL, media, xóa vật lý và tìm kiếm kết hợp được phác thảo để đối chiếu. Sinh Wiki và giao diện quản trị thuộc module khác. Đây là phân tích thiết kế cho Sprint 1. Tên sự kiện thành công và cách chống ghi trùng là đề xuất. Bảng xác nhận phía dưới ghi riêng các quyết định đã thống nhất.

| Thành phần | Nhận từ đâu | Trả cho ai | Nơi lưu |
|---|---|---|---|
| source · core | Web gửi metadata và xác nhận upload | Web nhận nguồn, job nhận khóa file | PostgreSQL giữ metadata, MinIO giữ bản gốc |
| job · core | source yêu cầu xử lý, worker báo tiến độ | RabbitMQ nhận lệnh, web đọc trạng thái qua core | PostgreSQL giữ trạng thái hiện tại của job |
| ingestion · AI worker | RabbitMQ gửi lệnh, MinIO cung cấp PDF | Core nhận kết quả, retrieval đọc chỉ mục | MinIO giữ bản parse, OpenSearch giữ đoạn và vector |
| retrieval · AI | Core cấp phạm vi, Chat đưa câu hỏi | Chat nhận đoạn có căn cứ, core lưu trích dẫn | OpenSearch phục vụ tìm kiếm, PostgreSQL giữ trích dẫn |

### Dữ liệu và quyền theo chức năng

Trong ví dụ W1, các mã ngắn thay cho UUID. Theo [xác nhận M1 của Tuấn ngày 28/12/2026](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10211), VIEWER chỉ được xem. EDITOR, ADMIN và OWNER được tải lên và sửa nguồn. Chỉ ADMIN và OWNER được ẩn nguồn vì thao tác này loại nguồn khỏi kết quả tìm kiếm của cả workspace. Core kiểm tra tư cách thành viên và quyền trên tài nguyên ở từng thao tác.

| Chức năng | Đầu vào và nơi cấp | Đầu ra và nơi dùng | Kiểm tra | Khi bị từ chối |
|---|---|---|---|---|
| Xin upload | Web gửi W1, lich.pdf, 2048 byte | Core cấp URL PUT ngắn hạn cho web | Core kiểm quyền ghi, kích thước và loại khai báo | Từ chối trước khi cấp URL |
| Gửi file | Web gửi byte tới khóa tạm U8 | MinIO giữ U8 cho core xác minh | MinIO kiểm chữ ký, khóa và hạn | Xin URL mới nếu hết hạn |
| Hoàn tất | Web gửi U8, thư mục F2, thẻ T4 | Core trả sourceId S7 và jobId J9 cho web | Core kiểm lại quyền ghi, chủ phiên, kích thước thực, loại thực, F2 và T4 thuộc W1 | Không tạo job, dọn file tạm theo hạn |
| Đổi phân loại | Web chọn S7, F3, T5 | Core cập nhật folder_id và source_tags cho thư viện | Core kiểm quyền ghi và khóa ghép W1 | Hủy cả thay đổi nếu một thẻ sai |
| Ẩn | Web chọn W1, S7 | Core ghi archived_at để loại S7 khỏi lần tìm mới | Chỉ OWNER và ADMIN | EDITOR nhận 403 kể cả khi tự tải S7 lên. Nguồn giữ nguyên |

| Chức năng | Đầu vào và nơi cấp | Đầu ra và nơi dùng | Kiểm tra | Khi bị từ chối |
|---|---|---|---|---|
| Phát lệnh | Core lấy J9 lần 1 của S7 | Worker nhận W1, J9, S7, attempt 1 và khóa gốc | Tài khoản core được phát lệnh vào exchange quy định | Giữ PENDING để phát lại |
| Parse và index | Worker nhận lệnh, tải bản gốc | AI lưu C1–C3 và báo kết quả cho core | Worker kiểm khóa khớp W1/S7 và quyền dịch vụ trên kho | Báo lỗi sau retry, không công bố dữ liệu |
| Nhận kết quả | Worker gửi J9, lần 1, khóa bản parse | Core cập nhật job và nguồn cho web | Core kiểm kênh sự kiện, nguồn gắn với job và lần đang chạy | Bỏ sự kiện cũ, cảnh báo nếu sai phạm vi |
| Xem tiến độ | Web hỏi J9 | Core trả PARSING và RUNNING cho web | Core kiểm quyền đọc W1 và nguồn | Ẩn thông tin job |
| Thử lại | Web gửi J9 đã FAILED | Core phát lần 2 cho worker | Core kiểm quyền ghi và nguồn còn hoạt động | Giữ lần cũ |
| Tìm đoạn | Chat hỏi “lịch thi”, core cho phép S7 | AI trả C1 trang 1 cho Chat | AI xác thực token và lọc cả hai nhánh tìm | Token sai thì từ chối, mất hết nguồn đã chọn thì yêu cầu chọn lại |
| Mở [1] | Web gửi mã tin M5 và vị trí 1 | Core trả liên kết trang 1 cho người học | Core kiểm quyền đọc hội thoại và file hiện tại | Không cấp URL |

### Tình huống cần phân tích

#### Từ tài liệu gốc đến vị trí bằng chứng

Đối chiếu đề tài `SP27_TamTTT_KnowPathAI.docx` với luồng PDF bên dưới. Các dòng sau mô tả thiết kế, chưa có kết quả chạy dịch vụ. Core kiểm quyền ghi, workspace, loại và giới hạn dung lượng trước khi nhận file, rồi kiểm lại lúc hoàn tất. Worker đọc đúng bản được giao. Bản parse lưu văn bản, vị trí và phiên bản trong kho của AI. Core chỉ cho phép tìm khi nguồn đã INDEXED và người dùng còn quyền đọc.

| Đầu vào mẫu | Worker tạo gì | Bấm trích dẫn sẽ mở gì | Ca lỗi cần phân biệt |
|---|---|---|---|
| PDF có chữ, trang 1 | Khối chữ theo thứ tự đọc, số trang, vùng trên trang | Trang 1 với vùng chứa ngày thi | Hai cột đọc lẫn thì kiểm lại thứ tự khối |
| DOCX, mục 2 có bảng | Đường dẫn tiêu đề, chỉ số đoạn hoặc hàng và ô trong bảng | Bản xem trước đúng phiên bản ở mục 2, hàng 3, ô 1 | Không tự gán trang theo máy người soạn vì bố cục có thể đổi |
| PPTX, slide 4 | Thứ tự slide, mã đối tượng chữ và vùng hình | Slide 4 và đối tượng chứa câu trích | Nếu không đọc được hình thì không suy nội dung từ tên slide |
| Markdown, mục Lịch thi | Cây tiêu đề, khoảng dòng 18–20 và khối mã tách riêng | Bản đã lưu tại dòng 18–20 | Hai tiêu đề trùng tên cần thêm đường dẫn và dòng |
| PDF scan hoặc ảnh nhúng trong tài liệu | OCR vùng ảnh thiếu lớp chữ, giữ vị trí ảnh trong trang, đoạn hoặc slide và độ tin cậy | Vùng ảnh gốc để người học kiểm tra chữ nhận dạng | Loại chữ OCR lặp với lớp văn bản. Nếu không có nội dung đủ đọc, báo lỗi thay vì tạo đoạn rỗng |

V3 lưu được khóa đoạn, trang và mốc thời gian. Mã đối tượng, đường dẫn mục, vùng ảnh, phiên bản và khoảng dòng cần ánh xạ bền từ khóa đoạn sang bản parse hoặc bổ sung bằng migration mới. Nếu không tra được vị trí cũ, báo không còn bằng chứng gốc. Không tự mở bản mới hay giả định trang 1.

#### Đề xuất cho web, âm thanh và video

| Luồng | Đầu vào và kiểm tra | Đầu ra và nơi dùng | Lỗi và việc cần chốt |
|---|---|---|---|
| Nhập URL thành nguồn WEB | Người có quyền ghi gửi URL công khai. Core giới hạn giao thức, đích, chuyển hướng, kích thước và thời gian tải | Lấy bản chụp nội dung, bỏ điều hướng, giữ URL, thời điểm, tiêu đề và vị trí khối. Trích dẫn mở bản đã dùng | Không lấy được trang thì báo lỗi nhập. V2 bắt buộc content_sha256, WEB không có original_key. Đề xuất tải vào vùng tạm trước khi tạo nguồn, tính dấu nội dung và thống nhất nơi lưu bản chụp với Nguyên |
| AUDIO, VIDEO | Người có quyền ghi gửi file theo luồng upload. Worker đọc thời lượng, tách âm thanh bằng FFmpeg, dùng Whisper tạo transcript | Mỗi đoạn có văn bản và khoảng thời gian theo file gốc. Ví dụ 65.000 đến 72.500 ms mở tại 01:05 và đánh dấu đến 01:12,5 | Thiếu tiếng hoặc mốc sai thì không bịa thời gian. Minh và Tuấn chốt định dạng phát được, Minh và Nguyên chốt cách mở bằng chứng |

Khi bấm [1], Core kiểm quyền với cả tin nhắn và nguồn. Đối với trang, mở đúng page_number. Đối với media, để page_number trống, kiểm tra 0 ≤ start_ms < end_ms ≤ thời lượng rồi cấp quyền phát và tua tới start_ms. Cả hai mốc phải đi cùng nhau. Nhập một URL vào thư viện khác với bật tìm web cho một câu hỏi.

#### Thư viện và tìm kiếm khi đang gõ

| Thao tác | Dữ liệu vào → ra | Quyền, giới hạn và phối hợp |
|---|---|---|
| Xem trước | S7 → trang, đoạn hoặc transcript có dấu vị trí | Core kiểm quyền mỗi lần mở. Nếu còn PARSING thì hiển thị tiến độ, không trả nội dung parse dở |
| Tự gắn thẻ | Tiêu đề và đoạn đã xử lý → danh sách thẻ gợi ý trong W1 | Đề xuất AI gợi ý, người có quyền ghi xác nhận, Core ghi source_tags sau khi kiểm lại từng thẻ. Tuấn và Minh chốt có cho phép tự áp dụng không |
| Xóa hẳn sau khi ẩn | S7 đã ẩn → yêu cầu dọn bản gốc, bản parse, chỉ mục và cache | Đề xuất chỉ OWNER yêu cầu, cần xác nhận và kiểm tra tham chiếu Chat, Wiki, slide trước khi dọn. Giữ trạng thái ẩn khi dọn lỗi, có thể thử lại. Chưa chốt thời gian lưu và cách xử lý khóa ngoại, không tự xóa hàng sources |
| Gợi ý từ khóa | Web gửi cụm đang gõ và phạm vi → Core trả kết quả nguồn và Wiki, loại, tiêu đề, đoạn khớp, vị trí | Đề xuất đợi 250 ms sau lần gõ cuối, bỏ kết quả về muộn. Lọc quyền trước khi xếp hạng và kiểm lại lúc mở. Không lộ tiêu đề hoặc số lượng mục bị ẩn |

Theo [phân công](../../rules/module-owners.md), Minh phụ trách nguồn và truy xuất, gồm phần tìm theo từ trên nguồn. Hải Đăng phụ trách Wiki và trạng thái revision. Đề xuất Minh phụ trách truy vấn kết hợp, Hải Đăng cung cấp điều kiện lọc trang và revision hiện hành. Chưa chốt người sở hữu giao diện tìm chung. Tìm nhanh trả danh sách để điều hướng, không gọi mô hình sinh câu trả lời.

#### Truy xuất theo đề tài

Worker giữ mục cha theo cấu trúc tài liệu. Mỗi đoạn con có mã cha, khóa đoạn, phiên bản nguồn và vị trí riêng. BM25 và vector tìm trên đoạn con trong cùng phạm vi, RRF gộp thứ hạng, cross-encoder chấm lại từng cặp câu hỏi và ứng viên trước khi chọn bằng chứng. Trả đoạn con và tiêu đề cha đã kiểm quyền. Không tự đọc thêm trang hoặc các đoạn bên cạnh. Phần B so sánh các bước bằng cùng tập câu hỏi.

#### Từ lich.pdf đến tin nhắn M5

Ví dụ giả định dùng workspaceId W1, sourceId S7, jobId J9 và attempt 1. C1, C2, C3 là bí danh của chunkId đầy đủ. Số dòng tính từ 1 trên từng trang của bản parse. Các dòng dưới đây là toàn bộ nội dung PDF ví dụ.

| Trang | Dòng | chunkId | Văn bản nguyên gốc |
|---|---|---|---|
| 1 | 1 | C1 | Lịch thi KPA101 ngày 12/05. |
| 1 | 2 | C2 | Lịch học KPA101 phòng B2. |
| 2 | 1 | C3 | Thi thử KPA101 ngày 09/05. |

1. Người học đưa lich.pdf vào F2, gắn T4. Web tải lên MinIO. Sau khi xác minh, core tạo S7 và J9 trong một giao dịch rồi phát lệnh xử lý.
2. Worker đọc bản gốc, tách ba dòng theo vị trí, lưu văn bản đã parse, lập chỉ mục ba đoạn và báo xong. Core ghi parsed_key, chuyển S7 sang INDEXED và J9 sang SUCCEEDED.
3. Người học hỏi “lịch thi”. Core giới hạn W1/S7. Retrieval gửi Chat đoạn C1 với văn bản nguyên gốc, trang 1, dòng 1 và điểm xếp hạng. C3 nói về thi thử nên không dùng làm ngày thi chính thức.
4. Chat trả “KPA101 thi ngày 12/05 [1].” Khi tin hoàn tất, core lưu M5 và trích dẫn có workspace_id W1, message_id M5, position 1, source_id S7, chunk_key bằng khóa đầy đủ của C1, excerpt bằng dòng đầu, page_number 1. Để trống start_ms và end_ms. Position là số thứ tự tham chiếu trong câu trả lời. Dòng gốc nằm trong bản parse.
5. Nhấn [1] tra M5 và position 1, kiểm lại quyền rồi mở trang 1. Nếu lập chỉ mục lại làm đổi ranh giới đoạn, chỉ dùng excerpt và trang đã lưu khi còn đúng bản gốc S7 và còn quyền. Đề xuất tạo sourceId mới khi thay file.
6. Nếu người dùng bấm dừng khi mới thấy “12/05 [1]”, UI giữ phần chữ với trạng thái đã dừng và vô hiệu hóa [1]. Không tạo citation có thể mở hoặc dùng tin này làm căn cứ lượt sau. Core chỉ ghi M5 hoàn tất và các citation đã kiểm tra trong cùng giao dịch. V3 chưa có trạng thái tin dở, cần thống nhất migration với Chat để lưu phần chữ dở và trạng thái riêng.

#### Xác minh bản gốc

Đề xuất cố định phiên bản đối tượng sau upload để URL còn hạn không ghi đè dữ liệu đã kiểm. Core đọc đúng phiên bản để kiểm kích thước, loại và tính SHA-256. Lưu 32 byte vào content_sha256. Với cùng W1 và hash, cho chọn mở lại bản có quyền xem hoặc tạo nguồn riêng. Trường hợp sau có mã nguồn và job mới. Không tiết lộ file trùng ở workspace khác.

Nếu web gửi lại complete do mất phản hồi, tra mã phiên U8 gắn với người gửi và trả S7/J9 trước đó. Cần bổ sung nơi lưu ánh xạ duy nhất cho phiên này. V2 mới có chỉ mục hash, chưa bảo đảm tính duy nhất của phiên. Nếu commit thành công nhưng broker gián đoạn, đề xuất ghi lệnh chờ phát cùng giao dịch và phát lại tới khi RabbitMQ xác nhận.

#### Chuyển trạng thái do core ghi

| Tác nhân | Nguồn trước → sau | Job trước → sau | Điều kiện và dữ liệu ghi |
|---|---|---|---|
| complete hợp lệ | Chưa có → PENDING | Chưa có → PENDING | INGEST, source_id S7, attempt 1 |
| Worker báo bắt đầu | PENDING → PARSING | PENDING → RUNNING | Ghi giờ bắt đầu đúng lượt |
| Worker thử lại | PARSING → PARSING | RUNNING → RUNNING | Giữ nguyên attempt, chưa ghi lỗi cuối |
| Worker xác nhận đủ đoạn | PARSING → INDEXED | RUNNING → SUCCEEDED | Ghi parsed_key và finished_at, failure_code rỗng |
| Hết retry | PARSING → FAILED | RUNNING → FAILED | Ghi finished_at và failure_code, giới hạn xem failure_detail |
| Người có quyền thử lại | FAILED → PENDING | FAILED → PENDING | Giữ J9, tăng attempt lên 2, xóa lỗi và giờ bắt đầu, kết thúc |
| Ẩn S7 | Giữ trạng thái xử lý | Giữ trạng thái job | Ghi archived_at độc lập với tiến độ |

Đề xuất nếu kết quả cuối tới trước sự kiện bắt đầu, core khóa lần PENDING tương ứng, áp dụng bước bắt đầu và kết thúc trong cùng giao dịch. Không tự tạo giờ bắt đầu của worker nếu thiếu bằng chứng. Sự kiện đến trễ không được đưa trạng thái cuối quay lại RUNNING.

#### Tiến độ và thông báo theo lượt chạy

**M2.** INGEST, SLIDES và VIDEO dùng chung bảng jobs. [Tuấn và Minh thống nhất ngày 28/12/2026](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10214) bổ sung bốn trường có thể để trống qua migration mới. V2 trên dev chưa có các trường này.

| Trường | Ví dụ với J9 |
|---|---|
| `progress_percent` | Chưa tính được thì để NULL. Giá trị 0 nghĩa là đã đo và chưa hoàn thành phần nào |
| `progress_stage` | Khi chưa tính được phần trăm, vẫn có thể báo bước đọc PDF |
| `dispatched_at` | Thời điểm Core đã gửi lệnh cho lượt hiện tại |
| `heartbeat_at` | Lần gần nhất worker báo còn hoạt động |

Worker báo tiến độ qua sự kiện, Core ghi theo workspace, job và attempt hiện tại. Đề xuất đặt lại cả bốn trường khi J9 chuyển sang lượt 2. Bản tin tiến độ của lượt 1 về muộn không được ghi đè lượt 2.

**K3.** [Khoa](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10206), [Tuấn](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10209) và [Minh](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10213) thống nhất ngày 28/12/2026 về thông báo kết quả cho người tạo job, tối đa một lần mỗi lượt. Notification hỏi Workspace ngay trước khi gửi và bỏ qua nếu người tạo đã mất quyền. Khi mở kết quả, dịch vụ cấp quyền truy cập kiểm tra lại.

Đề xuất sau khi Core ghi thành công SUCCEEDED hoặc FAILED, Job gửi sang Notification các trường `workspace_id`, `job_id`, `requested_by`, `attempt`, `status` và `kind`. Đây là dữ liệu Core tổng hợp từ jobs, khác với sự kiện worker gửi về. Ví dụ J9 lượt 1 báo FAILED hai lần chỉ tạo một thông báo. Lượt 2 SUCCEEDED có thể tạo thông báo mới nếu người nhận còn quyền.

[Bảng notifications trong V7](../../../services/core/src/main/resources/db/migration/V7__notifications_and_admin.sql) chưa có job_id và attempt. Đề xuất thêm hai trường bằng migration mới và đặt khóa duy nhất theo workspace_id, user_id, job_id và attempt cho thông báo job. Cách lưu khóa còn chờ Khoa xác nhận.

#### File hỏng và lỗi tạm thời

| Tình huống | Bên xử lý | Điều người học thấy |
|---|---|---|
| Đổi đuôi file thực thi thành PDF | Core từ chối ngay khi complete, không tạo S7 | Chọn đúng định dạng |
| PDF đúng loại nhưng hỏng bảng tham chiếu | Worker thử lại 3 lần cùng attempt. Sau lần cuối phát `event.job.failed` mang J9, attempt 1, mã đề xuất PDF_INVALID và lý do an toàn rồi chuyển thông điệp vào DLQ | Core ghi FAILED cho cả hai. Cần tải bản đã sửa thành nguồn mới |
| MinIO tạm mất kết nối | Worker dùng cùng chính sách retry. Nếu phục hồi, tiếp tục đọc đúng phiên bản | PARSING rồi INDEXED nếu thành công. Sau FAILED có thể thử lại trên S7 |
| Chỉ một phần lô ghi được | AI kiểm kết quả từng mục, thử lại và chưa báo hoàn tất | Chưa được tìm trên S7. Nếu hết lượt, core ghi FAILED |

Core nhận sự kiện lỗi trực tiếp. DLQ phục vụ điều tra. Đề xuất chờ broker xác nhận sự kiện trước khi kết thúc xử lý lệnh. Web chỉ nhận mã và gợi ý, chi tiết kỹ thuật dành cho quản trị viên. Không đưa khóa BYOK vào job, log hoặc DLQ.

#### Hai worker cùng nhận J9

[RabbitMQ](https://www.rabbitmq.com/docs/reliability) có thể giao lại lệnh nếu worker chết sau khi ghi nhưng trước khi xác nhận. Cần kiểm tra ở cả hai nơi ghi.

1. Đề xuất cố định bản gốc, cấu hình parse, model và thứ tự đoạn cho từng lượt. Khóa C1 ví dụ `W1/S7/J9/1/v1/1` gồm workspace, nguồn, job, attempt, phiên bản cấu hình và số thứ tự. Hai lần ghi dùng cùng `_id` và thao tác `index` của [Bulk API](https://docs.opensearch.org/2.19/api-reference/document-apis/bulk/). Hai lần gửi ba đoạn vẫn chỉ có ba khóa.
2. Nếu OCR có thể sinh kết quả khác nhau, chọn một bản parse bất biến bằng thao tác tạo có điều kiện. Worker thua cuộc đọc lại bản đã chọn. Đối chiếu danh sách khóa, số đoạn và khả năng tìm thấy sau refresh trước khi báo xong. Nếu danh sách lệch thì dừng công bố.
3. Core cập nhật có điều kiện theo W1, J9, attempt và trạng thái PENDING hoặc RUNNING. Chỉ khi đúng một hàng thay đổi mới ghi kết quả S7 trong cùng giao dịch. Nếu sự kiện lặp hoặc lần 1 về sau khi lần 2 bắt đầu, số hàng đổi bằng 0. Nếu hai kết quả cuối trái nhau, giữ kết quả đã commit và báo vận hành đối soát.
4. Theo N3, Core lưu phiên bản chỉ mục đang dùng cho S7 và gửi kèm phạm vi đã ký. Lần 2 có bộ khóa khác. Chỉ chuyển sang bộ mới khi đủ đoạn, sau đó AI dọn bộ cũ. V2 chưa có con trỏ phiên bản. Cần migration mới để lưu phiên bản theo workspace và nguồn, chỉ chuyển sau khi kiểm đủ các đoạn của lượt hiện tại.

#### Phạm vi tìm và thu hồi quyền

**Chat tương tác.** Web chốt lựa chọn cùng tin nhắn. Khi thực thi, Core mở rộng từng thư mục trong W1 xuống các thư mục con, hợp với các file chọn riêng rồi loại trùng. Sau đó giao với tập nguồn trong W1 mà người hỏi còn được đọc, đã INDEXED và chưa ẩn. Không dùng lịch sử Chat để mở rộng tập này.

| Lựa chọn lúc gửi | Phạm vi khi thực thi | Kết quả mong đợi |
|---|---|---|
| Không giới hạn từ đầu | Mọi nguồn đủ điều kiện trong W1 | Nếu chưa có nguồn, báo cần thêm tài liệu |
| Chỉ S7 hoặc danh sách S7, S8 | Chỉ các file được chọn còn hợp lệ | S8 bị ẩn thì chỉ tìm S7 |
| F2 và F3, kèm S7 | Gồm file trong hai cây thư mục và S7 | Nếu S7 cũng ở F2/con thì tính một lần |
| S7 là nguồn duy nhất đã chọn, sau đó bị ẩn | Tập chọn còn lại rỗng | Yêu cầu chọn lại nguồn, không gọi tìm kiếm và không chuyển sang cả W1 |
| S7 hợp lệ nhưng hỏi học phí | Đã tìm trong S7, không có bằng chứng phù hợp | Báo tài liệu chưa cho biết học phí, giữ nguyên lựa chọn |

Core kiểm tra workspace của các mã đầu vào, từ chối mã ngoài W1. Lựa chọn rỗng do lọc khác với chủ động chọn toàn workspace. Với câu hỏi cần nguồn, không tự chuyển sang tìm web.

**Cùng cấu trúc, hai đường cấp phạm vi.** Đề xuất dùng `{workspace_id: W1, sources: [(S7, v1)]}` làm ví dụ logic. Core giữ phiên bản đang dùng cho từng nguồn theo N3. Retrieval lọc theo W1 và từng cặp chính xác trước khi lấy top K ở cả BM25 và vector. Không tách danh sách ID và phiên bản thành hai bộ lọc độc lập. Không tin phạm vi do prompt hay web tự khai.

- Chat dùng token nội bộ một phút do Core ký, có sub, workspace_id, roles và aud=kpa-internal. AI kiểm chữ ký qua JWKS, hạn, audience và phạm vi. Claim danh sách cặp chưa được triển khai. Thiếu claim thì từ chối. Đo số byte sau ký với workspace lớn, so với giới hạn header của từng tầng. Nếu vượt giới hạn thì báo lỗi, không cắt bớt hay bỏ bộ lọc. Định dạng gọn cần thống nhất với Nguyên.
- Research chạy nền. Core tính danh sách rồi ghi vào lệnh job qua hàng đợi tin cậy, không kèm token Chat, BYOK hay khóa người dùng. Worker dùng đúng danh sách này. Thiếu danh sách thì job lỗi, danh sách rỗng thì dừng nhánh nguồn, không tìm cả workspace. Tìm web độc lập chỉ khi người dùng đã chọn và chính sách cho phép.
- Khi chạy lại, Core tính lại phạm vi theo quyền và phiên bản hiện tại. Worker không tự đổi sang bản mới. Trước khi lưu báo cáo, Core kiểm lại quyền và nguồn đã dùng. Nếu mất quyền thì không lưu. V2 chưa có loại job Research, cần migration mới và hợp đồng lệnh riêng.

**Dữ liệu trả Chat.** Với Q1, Retrieval trả S7, phiên bản v1, khóa C1, đoạn trích, điểm và vị trí. Vị trí là trang và khối đối với PDF, hoặc cặp start_ms, end_ms đối với media. Core kiểm quyền trước khi phát nội dung và trước khi lưu. AI không gọi ngược Core.

Nếu bị thu hồi quyền trong lúc sinh, Core dừng phát tiếp và không lưu câu hoàn tất hay trích dẫn mới. Phần đã stream không thể thu hồi. Minh và Nguyên cần chốt có chấp nhận khoảng trễ giữa hai lần kiểm hay phải giữ toàn bộ phản hồi tới lần kiểm cuối. Cách sau tăng thời gian chờ chữ đầu tiên.

#### Xóa nguồn khỏi thư viện

Đề xuất thao tác xóa trong bài này là ẩn bằng archived_at. Khi ẩn S7, loại khỏi lần truy xuất tiếp theo ngay ở core, vô hiệu cache theo W1/S7 và để AI dọn chỉ mục sau. Worker đang chạy có thể kết thúc J9 nhưng không được xóa archived_at hoặc đưa S7 vào phạm vi tìm. Chạy lại bước dọn sau khi job kết thúc để xử lý ghi muộn.

Theo Chat-Q49, khi nguồn bị ẩn, bị xóa hoặc không còn đọc được, Chat giữ nội dung tin nhắn lịch sử mà người dùng còn quyền xem. Web làm mờ [1], Core không trả excerpt hay cấp link mở file, kể cả khi còn bản cache. Dữ liệu lưu trước đó tuân theo chính sách lưu giữ riêng.

**Sản phẩm đã tạo trước khi ẩn nguồn (M3).** Ví dụ, slide và video đã tạo từ S7 vẫn giữ tham chiếu lịch sử sau khi S7 bị ẩn. Khi xem trích dẫn, người dùng thấy nhãn “Nguồn đã ẩn” và không thể mở file gốc. Core kiểm lại quyền trên sản phẩm mỗi lần cấp link tải. Nếu người dùng đã mất quyền thì ẩn cả đoạn trích và từ chối cấp link mới. Quy tắc này chỉ mô tả việc truy cập sản phẩm có sẵn.

#### Đối chiếu thiết kế

| Căn cứ | Ràng buộc áp dụng | Điểm phải chốt |
|---|---|---|
| [HLD §3–6](../../hld.md) và [thư viện](../../ui/source-library.md) | Core quản lý quyền và PostgreSQL, AI quản lý OpenSearch. Upload trực tiếp với URL ngắn hạn | HLD ghi 50 MB, UI ghi 50 MiB. Tạm lấy 50.000.000 byte để không vượt giới hạn hẹp hơn |
| [Thiết kế DB](../../db/design.md) và [V2](../../../services/core/src/main/resources/db/migration/V2__sources_and_jobs.sql) | Khóa ghép chặn gán thư mục, thẻ và job khác workspace. Một job giữ attempt hiện tại | Ánh xạ phiên upload, lệnh chờ phát và phiên bản chỉ mục là đề xuất bổ sung |
| [V3](../../../services/core/src/main/resources/db/migration/V3__chat_and_wiki.sql) | Trích dẫn giữ khóa đoạn, trang, excerpt và vị trí trên tin hoàn tất | Bổ sung trạng thái cho tin bị dừng. Nguồn ẩn không hiện excerpt theo Q49 |

## Phần B — Nghiên cứu và đề xuất

So sánh cách chia đoạn cố định và theo cấu trúc. Đối chiếu BM25, tìm kiếm vector và kết hợp cả hai trên cùng bộ câu hỏi tiếng Việt. Đề xuất đo Recall@K, độ trễ và chi phí lập chỉ mục.

| Quyết định | Phương án A | Phương án B | Tiêu chí so sánh | Lựa chọn và lý do | Hạn chế |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Mô tả nguyên lý thuật toán bằng một ví dụ, cách tích hợp với kiến trúc hiện có, rủi ro và phương án dự phòng. Ghi dữ liệu cần dùng, chỉ số và cách đánh giá. Tách kết quả đã kiểm chứng khỏi giả thuyết.

### Nguồn và câu hỏi mở

- Tài liệu gốc, đường dẫn và nhận định được hỗ trợ — …
- Câu hỏi cần chốt, người trả lời và hạn phản hồi — …

## Minh chứng nghiên cứu

### Phần A — Sơ đồ và xác nhận phụ thuộc

```mermaid
sequenceDiagram
    participant W as Web
    participant C as Core
    participant P as PostgreSQL
    participant M as MinIO
    participant R as RabbitMQ
    participant A as AI worker
    participant O as OpenSearch
    W->>C: W1, F2, T4 và metadata
    C->>P: Kiểm quyền ghi và phạm vi
    C-->>W: URL ký ngắn hạn
    W->>M: PUT lich.pdf
    W->>C: complete U8
    C->>M: Kiểm file và hash
    C->>P: Tạo S7 và J9 PENDING
    C->>R: job.ingest W1 S7 J9 lần 1
    R->>A: Lệnh và khóa file
    A->>R: event.job.started
    R->>C: J9 lần 1
    C->>P: S7 PARSING, J9 RUNNING
    A->>M: Đọc bản gốc
    alt Đọc được PDF
        A->>M: Lưu bản parse
        A->>O: Ghi và kiểm C1 đến C3
        A->>R: event.job.succeeded và parsed_key
        R->>C: Kết quả J9 lần 1
        C->>P: S7 INDEXED, J9 SUCCEEDED
    else File hỏng sau 3 lần thử lại
        A->>R: event.job.failed J9 lần 1 PDF_INVALID
        A->>R: Chuyển lệnh sang DLQ sau xác nhận
        R->>C: Sự kiện lỗi
        C->>P: S7 và J9 FAILED
    end
```

```mermaid
flowchart LR
    W[Web hỏi lịch thi] --> C{Core kiểm quyền W1}
    C -->|Còn S7| A[AI kiểm token]
    C -->|Mất hết nguồn đã chọn| R[Yêu cầu chọn lại nguồn]
    A -->|Phạm vi hợp lệ| O[OpenSearch lọc W1 và S7]
    O -->|Không có đoạn phù hợp| N[Báo thiếu bằng chứng]
    O -->|C1 trang 1| H[Chat soạn câu trả lời]
    H --> K{Core kiểm lại quyền}
    K -->|Còn quyền| S[Phát nội dung]
    S --> L{Hoàn tất và còn quyền khi lưu}
    L -->|Có| P[(PostgreSQL lưu M5 và trích dẫn)]
    L -->|Không| X[Dừng và vô hiệu hóa trích dẫn]
    P --> U[Web hiển thị ngày 12/05 và liên kết]
    K -->|Đã thu hồi| X
```

Đối chiếu theo [phân công](../../rules/module-owners.md) và mẫu từng thành viên. Đã [gửi câu hỏi ngày 29/12](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10225). Các mục chưa có trả lời được hẹn đối chiếu lại ngày 30/12/2026, không đổi hạn Jira. Xem [quyết định module nguồn](../../specs/source/README.md).

| Dữ liệu trao đổi | Bên gửi → bên nhận | Người cần xác nhận | Ngày xác nhận | Ca cần đối chiếu |
|---|---|---|---|---|
| W1, vai trò, S7 | Workspace → source | [Tuấn](05-tuan.md) | [28/12/2026 · M1](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10211) | EDITOR được sửa nhưng không được ẩn S7 |
| S7 đã ẩn, slide và video có sẵn | Source → Generation | [Tuấn](05-tuan.md) và Minh | [28/12/2026 · M3](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10221) | [Tuấn xác nhận M3](https://github.com/KnowPathAI/knowpath-ai/blob/40b6820d8db8110cea7c478643bcc84c47598fb3/docs/research/sprint-1/05-tuan.md#danh-sách-chờ-xác-nhận). Giữ sản phẩm, chặn mở S7 và kiểm quyền cấp link tải |
| W1, F2, T4 | Workspace → source | [Tuấn](05-tuan.md) | Chờ đến 30/12/2026 | T4 thuộc W2 thì từ chối cả giao dịch |
| J9, attempt, lỗi | Core ↔ worker qua RabbitMQ | [Nguyên](02-nguyen.md) | [29/12/2026 · N1](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10227) | Core kiểm workspace, job, attempt, bỏ qua sự kiện trùng và kết quả đến muộn của lượt cũ |
| S7, C1, excerpt, vị trí, điểm | Retrieval → Chat | [Nguyên](02-nguyen.md) | [29/12/2026 · N2](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10227) | Core kiểm trước khi phát và lưu. Vị trí mở rộng sang mốc video. Phần đã phát không thu lại được, chờ chốt độ trễ |
| S7, phiên bản chỉ mục | Core → Retrieval | [Nguyên](02-nguyen.md) | [29/12/2026 · N3](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10227) | Core chọn và ký cặp nguồn, phiên bản cho Chat. Cần migration mới và đo kích thước token |
| Khóa C1, trang và phiên bản | Ingestion → Wiki | [Hải Đăng](03-hai-dang.md) | Chờ đến 30/12/2026 | Đổi ranh giới đoạn khi index lại |
| Tiến độ J9 | Job → giao diện | [Tuấn](05-tuan.md) | [28/12/2026 · M2](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10211) | NULL khác 0% |
| Kết quả J9 | Core → thông báo | [Khoa](04-khoa.md), [Tuấn](05-tuan.md) | [28/12/2026 · K3](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10213) | Mỗi lượt tối đa một thông báo, kiểm quyền trước khi gửi. Cách lưu khóa còn mở |

#### Bất đồng cần xử lý

Các dòng đã chốt ghi rõ phương án được chọn. Các dòng còn chờ cần đối chiếu trước khi triển khai.

| Vấn đề | Đề xuất 1 | Đề xuất 2 | Người quyết định dự kiến | Hạn | Trạng thái |
|---|---|---|---|---|---|
| Quyền ẩn | Chỉ OWNER và ADMIN | Thêm EDITOR như [đề xuất ban đầu](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10201) | Tuấn và Minh | 29/12/2026 | [Chốt phương án 1 ngày 28/12/2026](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10211) |
| Kích thước | 50.000.000 byte | 52.428.800 byte | Minh và Tuấn | 30/12/2026 | Chờ |
| Kết quả Chat | Trả đủ trường theo N2 | Chỉ gửi khóa rồi đọc lại khi dùng | Nguyên và Minh | 29/12/2026 | Chốt phương án 1 theo N2 |
| Phiên bản đang dùng | Core lưu phiên bản theo nguồn | AI quản lý qua alias chỉ mục riêng | Minh và Nguyên | 29/12/2026 | Chốt phương án 1 theo N3 |
| Luồng trả lời khi quyền đổi | Kiểm tra trước mỗi đợt phát và chấp nhận phần đã gửi | Giữ đến khi kiểm tra lần cuối | Nguyên và Minh | 30/12/2026 | Chờ |
| Thư mục và thẻ khác workspace | Từ chối toàn bộ | Bỏ riêng thẻ sai và yêu cầu xác nhận lại | Minh và Tuấn | 30/12/2026 | Chờ, đang mô phỏng phương án 1 |
| Tham chiếu Wiki | Giữ trang và trích đoạn cũ | Ánh xạ lại khi đổi phiên bản | Hải Đăng và Minh | 30/12/2026 | Chờ |
| Chống thông báo trùng | Khóa J9 và attempt theo người nhận | Dùng mã sự kiện ổn định theo kết quả cuối | Khoa và Minh | 30/12/2026 | Chờ |

### Phần B — Mô phỏng thủ công

Chọn một tài liệu ngắn và một câu hỏi. Chia đoạn, đánh dấu vị trí gốc, minh họa embedding bằng vector giả định và xếp hạng các đoạn theo điểm. Chỉ ra đoạn được gửi cho Chat. Thử lại khi nguồn đã bị xóa.

**Ghi rõ “Mô phỏng — chưa kiểm chứng thực nghiệm”** bên cạnh kết quả giả định. Không cần viết code. Người đọc phải có thể lần theo dữ liệu để kiểm tra lập luận.

| Bước | Đầu vào cụ thể | Quy tắc hoặc phép tính | Đầu ra dự kiến | Giải thích |
|---|---|---|---|---|
| 1 | … | … | … | … |
| 2 | … | … | … | … |
| Ca lỗi hoặc thay đổi đầu vào | … | … | … | … |

Đối chiếu [yêu cầu về lập luận và nguồn tham khảo](00-mau.md#phần-b--mô-phỏng-thủ-công) trước khi gửi.

## Bảo vệ cuối sprint

**Hải Đăng (reviewer B) chấm toàn bộ 100 điểm** theo [quy trình bảo vệ](00-mau.md#bảo-vệ-cuối-sprint). Nguyên (reviewer A) duyệt phần A và để lại nhận xét trên PR để Hải Đăng đối chiếu.

### Câu hỏi gợi ý

1. Kích thước đoạn ảnh hưởng thế nào đến câu trả lời?
2. Khi nào tìm kiếm vector bỏ sót kết quả mà BM25 tìm được?
3. Khi xóa tài liệu, làm sao để kết quả tìm kiếm không trả lại đoạn cũ?

### Biên bản phản biện

Ngày bảo vệ · Người chấm — Hải Đăng · Link Jira · Phiên bản tài liệu

| Câu hỏi thực tế | Tóm tắt câu trả lời | Nhận xét của reviewer | Việc cần bổ sung và hạn |
|---|---|---|---|
| … | … | … | … |

### Kết quả bảo vệ

- Nhận xét của reviewer A (link PR) — …
- Dán [phiếu chấm chung](00-mau.md#phiếu-chấm) đã điền điểm và minh chứng vào đây sau buổi bảo vệ.
- Giải thích được nguyên lý cốt lõi — …
- Kết luận của reviewer B và hạn bổ sung nếu có — …

Cập nhật [minh chứng trên Jira](00-mau.md#checklist-evidence-trên-jira) cho từng phần.
