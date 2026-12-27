# Wiki và đồ thị tri thức

Hải Đăng · [S1.06 · SCRUM-319](https://bro73.atlassian.net/browse/SCRUM-319) do Minh duyệt · [S1.07 · SCRUM-320](https://bro73.atlassian.net/browse/SCRUM-320) do Nguyên duyệt · [Kế hoạch](README.md)

Đối chiếu đủ mục **Việc cần làm** của [phần A](https://bro73.atlassian.net/browse/SCRUM-319) và [phần B](https://bro73.atlassian.net/browse/SCRUM-320). Các gợi ý dưới đây chỉ là điểm bắt đầu.

## Phần A — Phân tích module

Ngày cập nhật: 27/12/2026 · Bản phân tích A: 1.0 · Người viết: Hải Đăng · Reviewer theo task: Hồng Minh Dương (Minh, `@mingsensei` theo bảng chủ module). Chờ đối chiếu tên hiển thị và tài khoản trong field Reviewer trên Jira trước khi gửi In Review. Hạn xác nhận phụ thuộc: 29/12/2026; hạn gửi review A: 30/12/2026.

### Người dùng, mục tiêu và phạm vi

Mục tiêu là chuyển hai nguồn được phép sử dụng thành một trang Wiki có trích dẫn đến đúng đoạn, wikilink/backlink, lịch sử sửa và cảnh báo chất lượng. Người học đọc và điều hướng tri thức; người biên soạn kiểm tra đề xuất AI rồi sửa; Khoa dùng revision cho học tập; Tuấn dùng revision cho sinh slide/video. Nguyên phụ trách thao tác từ chat/MCP và gateway; Minh cung cấp nguồn, chunk và trạng thái ingestion.

| Phạm vi | Nội dung |
|---|---|
| Trong SCRUM-319 | Phân tích tạo/đọc/sửa Wiki, diff/restore, xử lý nguồn đổi sau bản sửa tay, Page Graph từ wikilink, lint, quyền và dữ liệu trao đổi; chỉ viết Markdown |
| Chưa xử lý trong task này | Code, API contract cuối cùng, migration mới, prototype, benchmark, triển khai thuật toán và so sánh giải pháp thuộc SCRUM-320; giữ nguyên phần B |
| Mở rộng cần quyết định riêng | Deep Research tìm web, Semantic Graph cấp claim/entity, snapshot công bố nguyên tử, kho draft/review/publish, alias, outbox, lưu giữ lịch sử nguồn và finding nâng cao |
| Ranh giới trạng thái | `wiki_pages_current` hiện lấy revision cao nhất của trang hoạt động; không có cờ “đã duyệt nội dung” trên revision. Duyệt PR phần A là duyệt tài liệu, không phải quyền Publisher trong sản phẩm |

Các quy tắc mới dưới đây là **đề xuất nghiệp vụ, chưa xác nhận hoặc triển khai**. Quy tắc đã có trong HLD/DB được dẫn nguồn riêng; cấu trúc bảng hiện có không chứng minh service đã thực thi đầy đủ.

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| source / ingestion / retrieval | Minh: hai nguồn INDEXED, chunk, locator, phạm vi quyền | core/wiki và ai/wiki_agent nhận nội dung được phép và nhận diện bản nguồn | Minh xác nhận tính ổn định chunk, cách đọc lại đoạn cũ và thông báo nguồn đổi |
| wiki | Web/chat/MCP: yêu cầu, trang hiện tại, bản sửa, revision gốc và liên kết | core lưu trang/revision/citation/link; web hiển thị; learning/generation đọc một revision cụ thể | Đăng chịu trách nhiệm phân tích; Khoa, Tuấn xác nhận cách chọn revision |
| llm-gateway / chat / mcp | Nguyên: cấu hình model/quota, ngữ cảnh do core cấp, thao tác người dùng xác nhận | ai trả đề xuất hoặc lỗi; core tiếp tục kiểm quyền và lưu | Nguyên xác nhận payload, thao tác ghi từ chat và phương án hết quota |
| graph / lint | core: tập trang hoạt động, revision hiện tại, link; ai: nghi vấn ngữ nghĩa | Web: node/cạnh/backlink/finding; learning đọc lớp phủ cá nhân | Minh đối chiếu schema; Khoa xác nhận dữ liệu mastery riêng từng người |

### Căn cứ và cách sử dụng tài liệu tổng hợp

| Căn cứ | Nội dung kế thừa và giới hạn |
|---|---|
| File người dùng cung cấp: `Tong_hop_luong_nghiep_vu_Wiki_Phien_ban_Do_thi_Lint_Research.md`, v1.0, 27/12/2026 | Mục 6–8: đề xuất sinh/hợp nhất, diff, restore và Research; mục 9–11: Page Graph, đồng bộ và lint; mục 13–16: lỗi, UI và tiêu chí. Tóm tắt các điểm áp dụng ngay trong phần A này để reviewer không cần đường dẫn máy cá nhân |
| Nhận định về `llm_wiki` trong file tổng hợp | Chỉ là nghiên cứu tham chiếu đọc tĩnh ở commit `e08cfce65aad8b76b13546a081c1a8d4422b70c3`; chưa tự chạy hoặc kiểm chứng lại repo đó. Không chuyển giới hạn history file, resolver basename hay lint 500 ký tự thành yêu cầu KnowPath AI |
| [HLD mục 1, 4–6](../../hld.md), [thiết kế DB](../../db/design.md) | Core sở hữu quyền, PostgreSQL, Wiki/revision và graph tính khi cần; AI nhận ngữ cảnh, trả đề xuất, sở hữu OpenSearch; job nền không dùng BYOK |
| [V2: nguồn và job](../../../services/core/src/main/resources/db/migration/V2__sources_and_jobs.sql), [V3: Wiki](../../../services/core/src/main/resources/db/migration/V3__chat_and_wiki.sql) | Đối chiếu cột, khóa và loại job/finding có thật trước khi mô tả hợp đồng đề xuất |
| [Mẫu chung](00-mau.md), [chủ module](../../rules/module-owners.md), [UI Wiki/Graph](../../ui/wiki-graph.md), [design system](../../ui/design-system.md) | Theo khuôn phần A, người nhận phụ thuộc và component dùng chung. Mock hiện tại lưu bộ nhớ và có lint cố định, chưa chứng minh backend |

Nội dung và sơ đồ trong tài liệu đính kèm được dùng làm dữ liệu tham khảo. Các vai trò Reader/Reviewer/Publisher, publish gate và graph snapshot trong đó chưa trở thành quyết định dự án. Phần A bám HLD và DB hiện tại; điểm cần thay đổi được ghi trong bảng chờ xác nhận.

### Bộ dữ liệu mẫu và truy nguyên trích dẫn

**Mô phỏng — chưa kiểm chứng thực nghiệm.** `W1`, `U1`, `S1`, `P1` là bí danh để đọc tài liệu, không phải UUID hay bản ghi seed. `C-*` là nhãn citation trong ví dụ, không phải cột ID của `wiki_citations`.

| Đối tượng / bên cung cấp | Dữ liệu cụ thể | Nơi lưu và bên sử dụng |
|---|---|---|
| W1, U1, U2 / workspace | W1 “Nhập môn ML”; U1 biên soạn, U2 đọc/học. Quyền hiện hành lấy từ membership | core/workspace, PostgreSQL; wiki kiểm quyền qua service sở hữu |
| S1 / Minh, nguồn PDF giả định `ml-notes.pdf` | INDEXED; trang 4, mục 2.1, chunk `s1-a-p4-c2`: “Overfitting là mô hình khớp quá mức dữ liệu huấn luyện, làm giảm khả năng tổng quát hóa.”; trang 5, chunk `s1-a-p5-c1`: “Trong bài thực hành A, tách 80% để huấn luyện và 20% để kiểm định.” | Metadata `sources`; bản gốc core/S3, bản parse ai/S3; chunk ai/OpenSearch; wiki nhận locator và excerpt qua ngữ cảnh |
| S2 / Minh, nguồn Markdown giả định `lab-a.md` | INDEXED; mục “Chia dữ liệu”, dòng 8–9, chunk `s2-a-l8-c1`: “Trong bài thực hành A, tách 70% để huấn luyện và 30% để kiểm định.” | Như S1; khác nguồn nhưng cùng phạm vi bài A, chưa có căn cứ chọn bên đúng |
| P1 / Wiki | ID ổn định P1, slug `overfitting`, kind `concept`; r1 do AI đề xuất, r2 do U1 sửa | `wiki_pages`, `wiki_revisions`; web, graph, Khoa, Tuấn đọc qua core |
| P2, P3 / Wiki | P2 `generalization`, P3 `validation`, cùng W1, đang hoạt động; ví dụ có revision r1 | Đích wikilink của P1; không phải tài liệu nguồn S1/S2 |
| S1b / Minh, lần cập nhật S1 | Trang 5, chunk `s1-b-p5-c1`: “Bài thực hành A dùng 75% để huấn luyện, 25% để kiểm định; thay hướng dẫn 80/20 trước đây.”; đoạn định nghĩa trang 4 vẫn giữ | “b” là ký hiệu bản nguồn trong mô phỏng; DB chưa có `source_revisions`. Cách giữ S1a/S1b là phụ thuộc cần Minh xác nhận |

Trang P1/r1 dự kiến có nội dung:

> Overfitting là khớp quá mức dữ liệu huấn luyện và giảm khả năng tổng quát hóa. [C-DEF] Xem [[generalization]].
>
> Tài liệu bài A đang khác nhau: S1 hướng dẫn 80/20 [C-A], còn S2 hướng dẫn 70/30 [C-B]. Chưa chốt tỷ lệ áp dụng; xem [[validation]].

| Citation / vị trí trong Wiki | Đoạn nguồn cụ thể | Cách kiểm và dữ liệu lưu |
|---|---|---|
| C-DEF / câu định nghĩa | S1a, trang 4, mục 2.1, `s1-a-p4-c2`, đúng câu định nghĩa ở bảng trên | Người đọc bấm CitationChip; core kiểm quyền nguồn trước khi cấp nội dung. `wiki_citations`: W1/P1/1/S1/chunk; excerpt/locator do ngữ cảnh parse cung cấp |
| C-A / tỷ lệ 80/20 | S1a, trang 5, `s1-a-p5-c1`, đúng câu bài thực hành A | Không trích trang 4 để chứng minh tỷ lệ; giữ chunk cũ khi xem lịch sử |
| C-B / tỷ lệ 70/30 | S2a, dòng 8–9, `s2-a-l8-c1`, đúng câu “Chia dữ liệu” | Giữ hai nguồn, đưa nghi vấn CONTRADICTION cho người biên soạn kiểm tra |
| C-A2 / P1/r3 sau cập nhật | S1b, trang 5, `s1-b-p5-c1`, câu thay hướng dẫn 80/20 bằng 75/25 | Không đổi citation r1/r2 sang chunk mới. R3 vẫn giữ C-B và ghi khác biệt 75/25 với 70/30; chưa kết luận tỷ lệ nào đúng |

V3 chỉ lưu `source_id, chunk_key` theo revision, không lưu vị trí câu Wiki, excerpt, số trang hay bản nguồn như citation chat. Bảng trên là hợp đồng truy nguyên đề xuất, chưa phải schema đã hỗ trợ đầy đủ. Trước triển khai cần Minh xác nhận chunk/version bất biến và cách lưu locator/excerpt; nếu không đọc lại được đoạn cũ, phải báo “không còn bằng chứng gốc”, không mở im lặng đoạn mới. `source_message_id` có thể giữ tin nhắn gốc khi tạo từ chat, không thay thế `wiki_citations`.

### Dữ liệu và quyền theo chức năng

Mọi thao tác web/chat/MCP đều vào core. Tầng service core kiểm danh tính, membership W1, vai trò theo hành động, phạm vi trang/nguồn trước đọc và kiểm lại trước ghi kết quả AI. Các nhóm quyền đọc/ghi dưới đây là **đề xuất chờ Tuấn và Nguyên xác nhận**: OWNER/ADMIN/EDITOR ghi, VIEWER chỉ đọc; không tạo role Reviewer/Publisher mới. AI kiểm token nội bộ và lọc truy xuất theo scope do core cấp, không nhận quyền từ prompt. MCP cần đồng thời scope token, chủ token còn quyền và token chưa bị thu hồi.

| Chức năng | Đầu vào mẫu và bên cung cấp | Đầu ra, nơi lưu và bên sử dụng | Điều kiện truy cập / bên kiểm | Khi bị từ chối hoặc lỗi |
|---|---|---|---|---|
| Tạo trang từ hai nguồn | Minh: S1a/S2a INDEXED; U1: W1, chủ đề Overfitting; core gửi chunk, hướng dẫn Wiki và scope | AI trả Markdown + citation + link đề xuất; core/wiki lưu P1/r1, `wiki_citations`, `wiki_links`; web hiển thị; job WIKI_INDEX cho AI | Core kiểm quyền ghi và đọc các nguồn; AI chỉ nhận scope W1 hợp lệ | Thiếu nguồn/quyền: core không gửi ngữ cảnh, không tạo r1; sinh lỗi: giữ nguồn, báo lỗi cho U1 |
| Đọc trang và mở citation | U2: W1/P1/r1 hoặc revision chọn; core/wiki cung cấp nội dung, core/source cung cấp đoạn gốc | Markdown, metadata version, đoạn C-DEF/C-A/C-B; web đọc, Khoa/Tuấn tái sử dụng | Core kiểm quyền đọc trang và từng nguồn ở lúc mở; không coi biết ID là có quyền | Không có quyền: không trả nội dung/excerpt/URL; nguồn lịch sử không còn: báo thiếu bằng chứng |
| Sửa và lưu | U1: P1, base r1, thêm “Ghi chú cá nhân: kiểm tra leakage trước khi tăng độ phức tạp.” | Core nối r2 origin USER và bộ citation/link của r2; web đọc r2 | Core kiểm quyền ghi, khóa trang, so base với current trong transaction | Base cũ hoặc lưu lỗi: không ghi đè; giữ bản sửa chưa lưu ở editor để so sánh/lưu lại |
| Xem lịch sử và diff | U1/U2: P1, cặp r1/r2 do core cung cấp | Diff nội dung, nguồn, link, tác giả, thời gian; không ghi thêm revision; web History | Core kiểm quyền đọc cả hai revision và các nguồn mở kèm | Version không có/khác workspace: báo lỗi, không tự đổi sang current; dữ liệu hiện tại giữ nguyên |
| Khôi phục | U1: chọn P1/r2 khi current r3, xác nhận tác động và base r3 | Core tạo r4 origin ROLLBACK, `restored_version=2`; copy nội dung/citation/link r2, giữ r1–r3; web History | Core kiểm quyền ghi, bản cùng trang, base còn đúng sau xác nhận | Hủy: giữ r3; concurrent edit: yêu cầu xem diff lại, không áp dụng xác nhận cũ |
| Cập nhật khi nguồn đổi | Minh: S1b; core/job: WIKI_UPDATE, base r2; U1 nhận đề xuất | AI trả đề xuất D3; chỉ sau kiểm tra/xác nhận mới lưu r3, C-A2, giữ ghi chú U1; web và bên đọc nhận version rõ ràng | Core kiểm lại quyền nguồn/trang, attempt job và base; U1 xác nhận thay phần đã sửa | Nguồn thiếu/chưa INDEXED, AI lỗi hoặc base lệch: không tự ghi; r2 vẫn current, đề xuất cần xử lý lại |
| Ghi từ chat/MCP | Nguyên: tin nhắn M1 hoặc thao tác write, W1/P1, base r2, nội dung đề xuất | Đề xuất và diff; sau U1 xác nhận mới thêm revision có origin phù hợp, MCP kèm token; web/chat nhận ID/version | Core/chat hoặc core/mcp kiểm quyền; core/wiki kiểm lại trước ghi; không coi lời LLM là xác nhận người dùng | Chat chỉ hỏi đọc: không ghi; thiếu scope write/bị thu hồi: từ chối, Wiki không đổi |
| Wikilink/backlink và graph | core/wiki: revision hiện tại P1/P2/P3 và `wiki_links`; learning: mastery của U2 | Node/trang, cạnh có chiều, backlinks; core tính khi cần, web Graph/Links và Khoa sử dụng | Core lọc trang/đích theo W1 và quyền hiện hành; learning kiểm chủ dữ liệu cá nhân | Đích mất/archived: không hiện node/cạnh đó, giữ Markdown và cảnh báo; lỗi tải: báo lỗi có retry |
| Lint cấu trúc | core: P1/r2, tập trang hiện tại, wikilink đã parse | MISSING_PAGE/ORPHAN theo version trong `wiki_lint_findings`; web Lint dẫn editor | Core kiểm quyền chạy theo đề xuất nhóm ghi, quyền đọc finding theo trang/nguồn | Không hoàn tất quét: hiển thị lỗi/phạm vi chưa kiểm, không báo “không lỗi” |
| Lint nguồn/ngữ nghĩa | core gửi nội dung P1/r2, C-A/C-B và đoạn nguồn được phép cho ai/wiki_agent qua gateway | AI trả nghi vấn CONTRADICTION/OUTDATED và thiếu nguồn; core kiểm version rồi lưu loại được schema hỗ trợ; web cho người dùng review | Core kiểm scope; Nguyên cung cấp model/quota; kết quả chỉ đúng phạm vi đã đọc | Gateway timeout/hết quota: trạng thái kiểm tra chưa hoàn tất, không đóng finding cũ và không kết luận đã nhất quán |
| Đọc cho học tập/sinh nội dung | Khoa/Tuấn: W1/P1/version được chọn, mục tiêu và scope người dùng; core/wiki cung cấp revision | Khoa lưu quiz/thẻ gắn revision; Tuấn lưu `slide_references`; AI sinh theo nội dung đã ghim | Core kiểm quyền tại lúc lấy ngữ cảnh, nhận kết quả và tải đầu ra; Khoa kiểm riêng dữ liệu người học | Trang archived/không được đọc: không tự thay bằng r mới; báo bên gọi chọn nguồn hợp lệ khác |

### Đối chiếu dữ liệu với HLD và thiết kế database

| Dữ liệu / hành động | Căn cứ hiện có | Khoảng trống và hệ quả đối với phân tích |
|---|---|---|
| Trang, revision, lịch sử | V3: `wiki_pages`, `wiki_revisions`, view `wiki_pages_current`; khóa `(workspace_id,page_id,version)`; origin USER/AI/MCP/ROLLBACK | Khóa trang trước cấp version; revision và link/citation ghi trong cùng transaction. Kiểm base là đề xuất service, chưa có `base_version`/published pointer trong schema |
| Citation | V3: `wiki_citations` gắn source/chunk với revision cùng workspace | Chưa có SourceRevision, locator/excerpt cấp Wiki và claim mapping; không hứa truy nguyên lịch sử đầy đủ nếu chunk bị thay thế |
| Link và backlink | V3: `wiki_links` gắn trang nguồn + version + target ID; cấm tự nối và trùng cùng target | Backlink tính ngược từ link của revision hiện tại. Link chưa resolve không có target ID để insert: giữ token trong Markdown, tạo MISSING_PAGE, không bịa target |
| Graph | HLD quyết định 8 và mục 4; DB lấy version cao nhất cho mỗi trang hoạt động | Core tính từ trang/link khi cần, không thêm Neo4j hoặc graph worker/snapshot vào kiến trúc này. Đọc tập trang/link trong cùng ảnh chụp transaction là đề xuất để tránh lệch khi có concurrent save |
| Lint | V3: `wiki_lint_findings` có page/version, kind, detail, resolved_at; kind chỉ CONTRADICTION/OUTDATED/ORPHAN/MISSING_PAGE | Không có run/rule version/severity/fingerprint/waiver; “thiếu nguồn” chưa có kind. Cần quyết định mở rộng, không nhét sai loại để qua constraint |
| Job và kết quả AI | V2: `jobs`, `job_sources`, kind WIKI_UPDATE/WIKI_INDEX/LINT, status PENDING/RUNNING/SUCCEEDED/FAILED, attempt | Core nhận event một lần theo job/attempt và ghi nghiệp vụ cùng transaction; payload/event cụ thể chờ Minh/Nguyên. Không coi job SUCCEEDED là nội dung đã được người dùng duyệt |
| Tìm kiếm Wiki | HLD: core ghi revision, gửi job; AI index OpenSearch | Graph từ DB và search index có thể cập nhật khác lúc. Đề xuất index gắn page/version, từ chối kết quả job cũ; cơ chế trạng thái index theo trang chưa có trong V3 |
| Bản công khai | [V6](../../../services/core/src/main/resources/db/migration/V6__publication_and_generation.sql): `wiki_publications`, `publication_pages`, `moderation_events`; thiết kế DB yêu cầu đổi bản liên quan về PENDING khi có revision mới | Đây là kiểm duyệt công khai, không phải draft/review/publish từng revision. Restore cũng phải làm bản công khai liên quan về PENDING trong transaction |
| Học tập, sinh nội dung | [V4](../../../services/core/src/main/resources/db/migration/V4__quizzes_and_flashcards.sql), [V5](../../../services/core/src/main/resources/db/migration/V5__learning_and_memory.sql), V6: tham chiếu Wiki/revision và dữ liệu cá nhân | Đề xuất chốt revision tại thời điểm bắt đầu, giữ provenance sau Wiki đổi; tiêu chí “trang đã duyệt” và việc chặn dùng trang có mâu thuẫn chờ Khoa/Tuấn |
| Audit và quyền | HLD mục 5; DB quy định core kiểm service, ghi `audit_events.request_id` | Ghi actor/hành động/page/version và request ID; không log Markdown nhạy cảm/credential. FK cùng workspace không thay thế kiểm quyền |

### Tình huống cần phân tích

Mô tả khi nguồn thay đổi sau khi người dùng đã sửa Wiki. Đề xuất cách giữ bản sửa, phát hiện liên kết hỏng và cho phép quay lại phiên bản trước. Liệt kê component giao diện chung cần phối hợp.

Bổ sung một ví dụ dữ liệu cụ thể, sơ đồ luồng thành công, một ca lỗi và bên chịu trách nhiệm xử lý. Với mỗi phụ thuộc, ghi người xác nhận và điểm còn bất đồng.

## Phần B — Nghiên cứu và đề xuất

So sánh sinh lại toàn trang với cập nhật từng phần, lưu cạnh bằng PostgreSQL với cơ sở dữ liệu đồ thị. Nêu cách đo độ đúng của liên kết và tỷ lệ cảnh báo lint sai.

| Quyết định | Phương án A | Phương án B | Tiêu chí so sánh | Lựa chọn và lý do | Hạn chế |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Mô tả nguyên lý thuật toán bằng một ví dụ, cách tích hợp với kiến trúc hiện có, rủi ro và phương án dự phòng. Ghi dữ liệu cần dùng, chỉ số và cách đánh giá. Tách kết quả đã kiểm chứng khỏi giả thuyết.

### Nguồn và câu hỏi mở

- Tài liệu gốc, đường dẫn và nhận định được hỗ trợ — …
- Câu hỏi cần chốt, người trả lời và hạn phản hồi — …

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

Dùng hai tài liệu có một chi tiết mâu thuẫn. Soạn một trang Wiki có trích dẫn, liệt kê thực thể và quan hệ, vẽ đồ thị và ghi cảnh báo lint. Mô phỏng cập nhật nguồn sau khi người dùng sửa trang.

**Ghi rõ “Mô phỏng — chưa kiểm chứng thực nghiệm”** bên cạnh kết quả giả định. Không cần viết code. Người đọc phải có thể lần theo dữ liệu để kiểm tra lập luận.

| Bước | Đầu vào cụ thể | Quy tắc hoặc phép tính | Đầu ra dự kiến | Giải thích |
|---|---|---|---|---|
| 1 | … | … | … | … |
| 2 | … | … | … | … |
| Ca lỗi hoặc thay đổi đầu vào | … | … | … | … |

Đối chiếu [yêu cầu về lập luận và nguồn tham khảo](00-mau.md#phần-b--mô-phỏng-thủ-công) trước khi gửi.

## Bảo vệ cuối sprint

**Nguyên (reviewer B) chấm toàn bộ 100 điểm** theo [quy trình bảo vệ](00-mau.md#bảo-vệ-cuối-sprint). Minh (reviewer A) duyệt phần A và để lại nhận xét trên PR để Nguyên đối chiếu.

### Câu hỏi gợi ý

1. Với dữ liệu mẫu, lưu quan hệ bằng bảng hay cơ sở dữ liệu đồ thị hợp lý hơn?
2. Wiki nên hiển thị hai thông tin mâu thuẫn ra sao?
3. Làm sao cập nhật nội dung mà vẫn giữ phần người dùng đã sửa?

### Biên bản phản biện

Ngày bảo vệ · Người chấm — Nguyên · Link Jira · Phiên bản tài liệu

| Câu hỏi thực tế | Tóm tắt câu trả lời | Nhận xét của reviewer | Việc cần bổ sung và hạn |
|---|---|---|---|
| … | … | … | … |

### Kết quả bảo vệ

- Nhận xét của reviewer A (link PR) — …
- Dán [phiếu chấm chung](00-mau.md#phiếu-chấm) đã điền điểm và minh chứng vào đây sau buổi bảo vệ.
- Giải thích được nguyên lý cốt lõi — …
- Kết luận của reviewer B và hạn bổ sung nếu có — …

Cập nhật [minh chứng trên Jira](00-mau.md#checklist-evidence-trên-jira) cho từng phần.
