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
| wiki | Web/chat/MCP: yêu cầu, trang hiện tại, bản sửa, revision gốc và liên kết | core lưu trang/revision/citation/link; web hiển thị; learning/generation đọc một revision cụ thể | Đăng chịu trách nhiệm phân tích; Tuấn đã thống nhất H1/H2 cho slide, Khoa đối chiếu riêng phần học tập |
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
| Đọc cho học tập/sinh nội dung | Khoa/Tuấn: W1/P1/version được chọn, mục tiêu và scope người dùng; core/wiki cung cấp revision | Khoa lưu quiz/thẻ gắn revision; Tuấn lưu `slide_references`; AI sinh theo nội dung đã ghim | Core kiểm quyền đọc Wiki lúc lấy ngữ cảnh/nhận kết quả; module gọi kiểm riêng quyền tạo bài/slide và tải đầu ra, chờ Khoa/Tuấn chốt, không suy quyền tạo từ quyền đọc; learning kiểm chủ dữ liệu cá nhân | Trang archived/không được đọc: không tự thay bằng r mới; báo bên gọi chọn nguồn hợp lệ khác |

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
| Học tập, sinh nội dung | [V4](../../../services/core/src/main/resources/db/migration/V4__quizzes_and_flashcards.sql), [V5](../../../services/core/src/main/resources/db/migration/V5__learning_and_memory.sql), V6: tham chiếu Wiki/revision và dữ liệu cá nhân | Slide ghim revision khi tạo job theo H1/H2. Tiêu chí chọn trang cho học tập chờ Khoa xác nhận. |
| Audit và quyền | HLD mục 5; DB quy định core kiểm service, ghi `audit_events.request_id` | Ghi actor/hành động/page/version và request ID; không log Markdown nhạy cảm/credential. FK cùng workspace không thay thế kiểm quyền |

### Tình huống cần phân tích

Các trạng thái D3/“chờ xác nhận” dưới đây biểu diễn đề xuất chưa áp dụng, không phải bảng draft hoặc enum job mới. V2 chỉ có PENDING/RUNNING/SUCCEEDED/FAILED. Chỗ lưu đề xuất phía server và cách giữ qua tải lại trang cần chốt; trước khi có kho này không cam kết khôi phục bản nháp sau reload/đóng tab.

#### Luồng tạo trang từ hai nguồn

**Mô phỏng — chưa kiểm chứng thực nghiệm.** Luồng đề xuất bám ranh giới HLD; tên dữ liệu/sự kiện bên trong sơ đồ chưa phải API contract.

```mermaid
flowchart TD
    A[U1 chọn W1 và S1a S2a trên web hoặc chat] --> B{Core service kiểm quyền ghi và đọc nguồn}
    B -->|Không đạt| E1[Core từ chối; không gửi nội dung cho AI; chưa tạo trang]
    B -->|Đạt| C{Source service: cả hai nguồn INDEXED?}
    C -->|Không| E2[Core báo nguồn chưa sẵn sàng; giữ nguồn; chưa tạo revision]
    C -->|Có| D[Core gửi chunk và locator được phép qua AiEngineClient hoặc job]
    D --> F[AI wiki_agent gọi LLM Gateway; trả Markdown và citation/link đề xuất]
    F --> G{Core kiểm đầu ra, source identity và scope}
    G -->|Sai hoặc AI lỗi| E3[Core báo thất bại; không lưu trang từ đầu ra lỗi]
    G -->|Đạt| H[Web hoặc chat cho U1 xem nội dung và hai tỷ lệ mâu thuẫn]
    H --> I{U1 chấp nhận lưu đề xuất?}
    I -->|Không| E4[Giữ ngoài Wiki; chưa có r1]
    I -->|Có| J{Core kiểm lại quyền và nguồn còn đúng}
    J -->|Thay đổi| E5[Giữ đề xuất để xem lại; không áp dụng xác nhận cũ]
    J -->|Đúng| K[Core transaction: P1 r1 AI, citations, links, audit; publication liên quan về PENDING nếu có]
    K --> L[Core tính Page Graph từ PostgreSQL; lưu hoặc yêu cầu lint đúng r1]
    K --> M[Core yêu cầu WIKI_INDEX; AI cập nhật OpenSearch, trả event; core ghi trạng thái job]
    L --> N[Web đọc P1/r1, graph và cảnh báo; search hiển thị trạng thái riêng]
    M --> N
```

Core chỉ đưa chunk đã được phép vào ngữ cảnh. AI trả dữ liệu đề xuất, không ghi PostgreSQL hoặc gọi ngược nghiệp vụ core. Tạo thất bại ở transaction thì rollback toàn bộ trang/revision/citation/link; lỗi index sau commit không rollback mất trang đã lưu. Nếu dùng job, core kiểm job/attempt và phạm vi hiện hành trước nhận kết quả; bản không phù hợp không được áp dụng.

#### Luồng sửa, xem diff và khôi phục

```mermaid
flowchart TD
    A[U1 mở P1/r1 qua core; web giữ base 1] --> B[Editor thêm ghi chú cá nhân; Save changes]
    B --> C{Core kiểm quyền và khóa P1; current bằng base?}
    C -->|Không| E1[Core báo xung đột; web giữ bản sửa; current không bị thay]
    E1 --> D[U1 xem diff base - bản sửa - current và hợp nhất]
    D --> B
    C -->|Có| F[Core transaction: nối r2 USER và citation/link, audit]
    F --> G[History: U1 hoặc U2 chọn r1 và r2]
    G --> H{Core kiểm quyền đọc và hai version tồn tại?}
    H -->|Không| E2[Báo lỗi đọc; không đổi version đang lưu]
    H -->|Có| I[Web hiển thị diff Markdown, nguồn, link, tác giả, thời gian; không ghi]
    I --> J[Muốn restore: chọn r2; ví dụ lúc này current r3]
    J --> K[Core trả nội dung r2 và diff với r3; web hỏi xác nhận restore]
    K --> L{U1 xác nhận tạo revision mới?}
    L -->|Hủy| E3[Giữ r3 và toàn bộ lịch sử]
    L -->|Có| M{Core kiểm lại quyền; khóa P1; current vẫn r3?}
    M -->|Không| E4[Không restore; giữ current mới; yêu cầu xem diff và xác nhận lại]
    M -->|Có| N[Core thêm r4 ROLLBACK restored_version 2; giữ r1 r2 r3; dựng citation/link r4]
    N --> O[Kiểm lint r4; tính lại graph; yêu cầu index; bản công khai liên quan về PENDING]
```

Sửa tay thông thường lưu bằng hành động Save changes sau kiểm base. Bắt buộc có xác nhận riêng khi áp dụng đề xuất AI lên phần đã sửa tay, thay toàn trang, restore hoặc bỏ bản nháp chưa lưu. Nếu nội dung/quyền/base/nguồn thay đổi sau khi xem preview thì xác nhận cũ hết giá trị; hộp thoại “đồng ý ghi đè” không được dùng để bỏ qua xung đột. Diff phải ghi rõ cặp version; không âm thầm so với current mới.

#### Nguồn đổi sau khi người dùng sửa Wiki

**Mô phỏng — chưa kiểm chứng thực nghiệm.** D3 là đề xuất trên base r2; ghi chú U1 không được tự bỏ chỉ vì nguồn mới khác nội dung cũ.

| Bước / bên xử lý | Đầu vào và hành động | Đầu ra, trạng thái sau bước |
|---|---|---|
| 1. Minh → core/source | Nhận S1a/S2a INDEXED và đoạn nguồn như bảng mẫu | Core/wiki đủ ngữ cảnh tạo P1/r1; C-DEF, C-A, C-B được định danh đến đoạn cụ thể |
| 2. U1 → core/wiki | U1 chấp nhận đề xuất r1 có hai tỷ lệ và mở finding CONTRADICTION | P1/r1 AI được lưu; link P1→P2, P1→P3; không chọn 80/20 như sự thật duy nhất |
| 3. U1 → core/wiki | Sửa r1, thêm ghi chú “kiểm tra leakage…” rồi Save changes với base 1 | r2 USER giữ C-DEF/C-A/C-B và link; r1 vẫn xem được; finding r1 không tự chuyển thành kết quả kiểm r2 |
| 4. Minh → core/job → AI | S1 đổi thành S1b, tỷ lệ mới 75/25; WIKI_UPDATE gửi base r2, bản nguồn và chunk được phép | AI trả D3 thay C-A bằng C-A2. D3 phải giữ phần ghi chú và C-B; r2 tiếp tục current trong lúc U1 chưa đồng ý |
| 5. core/wiki → U1 | So ba phía: base r2 đã gửi AI, current đọc lại, D3; đồng thời đối chiếu nội dung nguồn cũ/mới | Nếu current vẫn r2, U1 xem “80/20 → 75/25”, ghi chú được giữ; nếu AI muốn xóa ghi chú thì đánh dấu xung đột cần chọn từng phần |
| 6. U1 → core/wiki | U1 chọn giữ ghi chú, chấp nhận đổi đoạn tỷ lệ; core kiểm quyền/base/nguồn lần cuối | Thêm r3 AI có tác giả người yêu cầu theo hợp đồng cần chốt; giữ C-DEF, C-A2, C-B. Cảnh báo mâu thuẫn 75/25 với 70/30 vẫn mở nếu cùng phạm vi |
| 7. U1 → core/wiki | Một thao tác lưu trữ trang P3 `validation` làm đích link không còn hoạt động | Markdown P1 vẫn có `[[validation]]`; graph loại P3 và cạnh tới P3; core tạo/yêu cầu kiểm MISSING_PAGE trên r3. P1→P2 còn hợp lệ |
| 8. U1 → core/wiki | Muốn quay về nội dung r2, xem diff với r3 và xác nhận base 3 | Thêm r4 ROLLBACK, restored_version 2; ghi chú còn, tỷ lệ trở về 80/20 và 70/30. Không xóa r3, không hoàn nguyên S1b và không tự bỏ lưu trữ P3 |
| 9. core → lint/index → người đọc | Kiểm lại r4 với trạng thái nguồn/trang hiện tại | MISSING_PAGE cho P3 còn; OUTDATED do S1a cũ; CONTRADICTION cần xem lại. Citation lịch sử chỉ mở đúng đoạn S1a nếu còn lưu và đủ quyền; không coi restore là sửa hết lỗi |
| 10. Tuấn → core/wiki | Bấm tạo slide từ P1/r3, sau đó lưu P1/r4 khi job đang chạy | Job tiếp tục đọc r3. Slide đã tạo và slide khi job hoàn tất đều dẫn về r3. Muốn dùng r4, người dùng tạo lượt mới. |

Nếu U1 đã tạo r3 USER trong khi D3 còn chạy, D3 không được lưu thành r4 chỉ nhờ tăng version. Core giữ current r3, báo base r2 đã cũ và yêu cầu hợp nhất/xem lại. Kết quả của attempt cũ hoặc job lặp không tạo thêm revision. Nếu nguồn tiếp tục đổi trong lúc xem D3, cũng phải dựng lại ngữ cảnh và xác nhận; page base trùng thôi chưa đủ.

Đề xuất bảo vệ bản sửa bằng cách giữ revision đã lưu bất biến và giữ đề xuất chưa được chấp nhận ngoài `wiki_revisions`. Nếu chưa có kho proposal/draft bền vững, UI phải nói rõ draft chỉ còn trong phiên; cách lưu và khôi phục đề xuất qua reload cần chốt trước triển khai. Không dùng `wiki_pages_current` làm kho bản nháp vì mỗi revision mới sẽ thành nội dung hiện tại.

#### Node, edge, wikilink và backlink

Page Graph trong phạm vi này biểu diễn trang và liên kết điều hướng, không xác nhận quan hệ ngữ nghĩa đúng/sai. Node P2 mang loại `concept` khác với một bảng entity/claim riêng. Nguồn S1/S2 được mở qua citation, không tự biến thành node trang `source` khi chưa có trang Wiki tương ứng.

| Thành phần | Định danh / dữ liệu mẫu | Quy tắc tạo, đọc và cập nhật | Người dùng / nơi xử lý |
|---|---|---|---|
| Node | `(W1,P1)`, label Overfitting, kind concept, current version 2 | Từ `wiki_pages_current`; ID độc lập slug/title; bỏ trang archived hoặc không được đọc | Core tính; web Graph mở đúng trang và version hiển thị |
| Edge | `(W1,P1,2,P2)` tương ứng P1→P2 | `wiki_links` có chiều theo trang nguồn/version; chọn revision hiện tại, hai đầu còn hoạt động và cùng scope. Hai lần nhắc P2 cùng r2 không tạo hai cạnh | Core tính; web có thể gộp đường vẽ nhưng không làm mất hướng trong dữ liệu |
| Wikilink hợp lệ | Token `[[generalization]]` trong P1/r2 resolve thành P2 | Resolve trong W1; lưu đích ID cùng revision. Khi sửa nội dung phải parse lại; quy tắc alias/đổi slug chưa được chốt | Editor gợi ý; core quyết định hợp lệ, frontend không tự bảo đảm quyền |
| Wikilink hỏng | `[[validation]]` khi P3 archived; hoặc `[[regularization]]` chưa có trang | Giữ nguyên Markdown và cảnh báo. Archived target vẫn có FK lịch sử nhưng không có cạnh graph hiện tại; target không tồn tại thì không thêm `wiki_links` với ID bịa | Người biên soạn đổi đích hoặc tạo trang có nguồn; core tính lại sau thao tác |
| Backlink | P2 được P1/r2 liên kết tới | Truy vấn ngược các link của revision hiện tại; không tính cả P1/r1, r2, r3 thành ba backlinks; không trả nhãn trang ngoài quyền | Web Links/P2 và local graph; không có bảng backlink riêng |
| Lớp phủ học tập | U2, P1, điểm mastery nếu có | Core nhận từ learning, kiểm dữ liệu cá nhân; không cộng thành nội dung Wiki công khai | Khoa xác nhận; web graph cá nhân |

Ví dụ graph ở r2 và sau khi P3 bị lưu trữ:

```mermaid
flowchart LR
    subgraph Before[Truoc luu tru P3 - P1 r2]
        A["P1 Overfitting"] -->|wikilink| B["P2 Generalization"]
        A -->|wikilink| C["P3 Validation"]
    end
    subgraph After[Sau luu tru P3 - P1 r3]
        D["P1 Overfitting"] -->|wikilink hop le| E["P2 Generalization"]
        D -.->|token con trong Markdown - khong phai canh graph| F["MISSING_PAGE: validation"]
    end
```

Khi tạo/sửa/restore, core nối revision/citation/link trong cùng transaction và vô hiệu kết quả graph cũ phía client; graph đọc lại từ DB. Khi archive/đổi quyền, áp dụng lọc ngay lúc đọc, kể cả trước khi client refresh; không lộ label/đoạn nguồn qua graph cache cũ. Nếu chọn dùng cache ở LLD, key và invalidation phải phản ánh workspace, tập version và scope; chưa coi đây là cache đã triển khai.

Job WIKI_INDEX thuộc AI/OpenSearch, có thể chậm hoặc lỗi dù Wiki/graph từ DB đã đúng. Đề xuất hiển thị “Wiki r3 đã lưu, tìm kiếm chưa cập nhật” và gắn version cho kết quả index, bỏ kết quả r2 đến sau r3; trạng thái đồng bộ theo trang còn cần contract. Không đưa graph build worker hay PublishedSnapshot từ tài liệu tham khảo vào HLD mà chưa chốt thay đổi kiến trúc.

#### Điều kiện cảnh báo lint và xử lý finding

Mức độ và thời điểm ở bảng là đề xuất, không phải cột severity/gate có sẵn. Chạy cấu trúc trên revision mục tiêu khi lưu và khi đích bị archive; chạy ngữ nghĩa theo yêu cầu hoặc job LINT sau nguồn đổi. Nếu AI chỉ đọc một phần nội dung thì báo rõ phạm vi, không kết luận cả trang đã được kiểm.

| Rule / tình huống | Điều kiện và ví dụ | Mức đề xuất / loại V3 | Xử lý, bên chịu trách nhiệm và điều kiện hết cảnh báo |
|---|---|---|---|
| Liên kết hỏng | Token trong Markdown không resolve được trang hoạt động trong W1; P3 archived, P1 vẫn nhắc validation | Warning / MISSING_PAGE | Core/wiki kiểm toàn token, không chỉ FK đã lưu; U1 sửa hoặc tạo đích. Kiểm lại đúng revision và trạng thái đích trước khi resolved |
| Trang cô lập | Định nghĩa đề xuất: node hoạt động có số cạnh vào + ra bằng 0 trong toàn Page Graph W1 được core kiểm tra | Info / ORPHAN | Không suy từ một màn local/filter; kiểm toàn scope hợp lệ, không tiết lộ trang bị ẩn. U1 thêm link có ý nghĩa; kiểm lại degree. Khác với orphan “không có link vào” trong repo tham chiếu; chờ chốt định nghĩa |
| Thiếu nguồn | Claim thực tế không có citation, citation không hỗ trợ câu, hoặc nguồn/chunk gốc không còn đọc lại được; ghi chú cá nhân được gắn nhãn riêng | Warning / chưa có kind tương ứng | Cần quyết định mở rộng schema với Minh; tạm biểu diễn trong báo cáo phân tích/UI đề xuất, không lưu bằng loại giả. Người biên soạn bổ sung/đính chính, xác minh đoạn nguồn |
| Mâu thuẫn | Hai phát biểu cùng bài A, cùng điều kiện nhưng 80/20 khác 70/30; sau cập nhật thành 75/25 khác 70/30 | Warning / CONTRADICTION | AI chỉ nêu nghi vấn và C-A/C-B hoặc C-A2/C-B; U1 đối chiếu phạm vi/thời kỳ/thẩm quyền. Chưa đủ bằng chứng thì giữ cả hai và nhãn chưa chốt; không tự chọn số mới hơn |
| Lỗi thời do nguồn đổi | Revision giữ tỷ lệ 80/20 nhưng nguồn mới đã thay bằng 75/25; phải xác minh quan hệ bản nguồn | Warning / OUTDATED | Minh cung cấp thông tin nguồn đổi; core/wiki xác định trang bị ảnh hưởng. Cập nhật sau xác nhận hoặc giữ bản lịch sử có nhãn; chạy lại trên revision mới |
| Sai phạm vi/không có quyền | Link/citation khác workspace hoặc người dùng bị thu hồi quyền | Từ chối hành động / không phải finding nội dung có thể bỏ qua | Core kiểm service và scope trước AI/đọc/ghi; không đưa excerpt/label trái quyền vào báo cáo. FK chỉ bổ sung toàn vẹn, không thay quyền |

Finding gắn `page_id,version`; sửa trang không tự đóng finding của bản cũ hay coi kết quả lint r2 là của r3. Nút Fix chỉ đưa tới editor/đề xuất; sau sửa cần kiểm lại. Với schema hiện tại, trạng thái lưu chỉ suy từ `resolved_at` rỗng/có giá trị; trạng thái UI “đang kiểm”, “chưa hoàn tất”, “cần xem lại” chưa có bảng run/finding lifecycle riêng. Dismiss/Waive/fingerprint/rule version trong file tổng hợp là phần mở rộng, không tự ghi như đã hỗ trợ. Tạo stub có thể làm link resolve nhưng vẫn thiếu bằng chứng, nên không đồng nghĩa đạt chất lượng.

#### Nhánh lỗi và trách nhiệm xử lý

| Lỗi / điểm phát hiện | Bên xử lý | Trạng thái dữ liệu và phản hồi cho người dùng | Cách tiếp tục |
|---|---|---|---|
| Không đủ quyền hoặc bị thu hồi khi AI đang chạy | Core service; Nguyên/Tuấn chốt contract quyền | Không áp dụng kết quả, không trả nội dung ngoài quyền; revision hiện tại không đổi | Yêu cầu chủ workspace xem quyền; không retry ghi với quyền cũ |
| Base r2 đã thành r3 khi lưu D3/restore | Core/wiki dưới khóa trang; web giữ bản sửa nếu còn quyền | Xung đột; không thêm revision từ proposal cũ; current r3 giữ nguyên | Xem diff ba phía, chọn phần giữ, gửi lại base mới và xác nhận lại |
| Nguồn bị sửa/chưa INDEXED hoặc chunk lịch sử bị thay | Core/source và retrieval của Minh | Không dùng chunk mới giả làm citation cũ; dừng áp dụng đề xuất thiếu bằng chứng | Chờ nguồn sẵn sàng hoặc chọn lại nguồn; xác nhận lại sau dựng ngữ cảnh |
| LLM timeout, hết quota, output thiếu citation/sai scope | AI gateway báo lỗi; core/wiki/job nhận và hiển thị | Trang cũ và bản sửa tay giữ nguyên; lint chưa hoàn tất, không được hiển thị PASS | Đồng bộ: theo HLD không tự retry sinh nội dung; người dùng bấm lại. Job: worker retry theo HLD |
| Job nền hết retry | AI worker và core/job của Minh | Worker phát event.job.failed rồi DLQ; core ghi FAILED đúng job/attempt; không coi DLQ là cơ chế cập nhật DB | Người dùng retry theo V2 tăng attempt trên cùng job, bỏ lỗi/thời điểm hoàn tất cũ; kết quả attempt cũ bị bỏ qua |
| Transaction lưu r3 lỗi | Core/wiki | Rollback revision/citation/link và trạng thái công khai liên quan; r2 còn; web giữ nội dung chưa lưu | Báo lỗi problem+json có code và X-Request-Id theo quy tắc; retry sau kiểm lại base |
| WIKI_INDEX lỗi sau lưu r3 | AI worker / core/job | r3 và graph DB vẫn tồn tại; search chưa cập nhật, job FAILED; không báo đã đồng bộ | Retry index có kiểm version/idempotency, không sinh r4 chỉ để index lại |
| Lưu trữ đích P3 / link không tồn tại | Core/wiki; U1 sửa nội dung | Không có cạnh hợp lệ tới P3, có MISSING_PAGE; không sửa/xóa Markdown yên lặng | Chọn đích hợp lệ hoặc tạo trang; kiểm lại link và finding |
| Mất kết nối SSE | Web nối lại, core trả trạng thái job từ DB | Không suy thất bại hay hoàn tất chỉ từ mất stream; không gửi ghi lặp | Đọc trạng thái job/attempt hiện tại rồi tiếp tục hiển thị |

HLD mô tả retry thủ công tạo attempt mới; V2 mô tả cụ thể tăng attempt trên cùng bản ghi jobs. Phân tích dùng V2 để tránh bịa bản ghi job mới. Tên mã lỗi xung đột/nguồn đổi và payload xử lý xác nhận phải chốt ở API contract với Minh/Nguyên; không coi nhãn trong bảng là mã API đã tồn tại.

#### Component giao diện chung cần phối hợp

| Luồng / trạng thái | Component hiện có theo S05/S13c | Phối hợp và nội dung cần chốt |
|---|---|---|
| Điều hướng, đọc và sửa | WikiTree, MarkdownReader, EditorColumns, EditorHeader, ResponsiveSidebar; editor thuộc feature Wiki | Đăng ghép feature Wiki; Minh thống nhất cách mở nguồn; giữ draft khi Save lỗi, hiển thị version rõ |
| Citation và backlink | CitationChip, SidePanel, FilePreview | Minh cung cấp đoạn/locator có quyền; Nguyên dùng cùng cách mở citation từ chat; mobile dùng panel/dialog responsive |
| History, diff, restore | ConfirmDialog, DataTable; màn history/diff thuộc feature Wiki | Đăng chốt UI so sánh hai revision và restore thành revision mới; thêm phần nguồn/link vào diff nếu feature hiện tại chưa hỗ trợ |
| Rời editor, áp dụng AI | UnsavedChangesDialog, ConfirmDialog, Dialog, Button | Giữ/sửa tiếp/bỏ draft rõ ràng; preview ghi đè và xung đột thuộc nghiệp vụ Wiki, không tự thêm component chung trong task tài liệu |
| Graph và chi tiết | Canvas feature graph, layoutGraph, SidePanel; GraphCanvas trong catalog S05 là tham chiếu | Đăng/Khoa thống nhất node, hai chiều, lớp phủ mastery và dữ liệu riêng từng người; không dựa chỉ vào màu |
| Lint và tìm trang/nguồn | DataTable, FilterBar, Badge, Alert, ResourcePicker | Đăng/Minh thống nhất MISSING_PAGE và nguồn thiếu; Nguyên thống nhất lỗi gateway; kết quả AI là nghi vấn cần review |
| Tác vụ và trạng thái nội dung | JobProgress, ProcessStatusBadge, ContentState, Skeleton, EmptyState, ErrorState, toast | Minh/Nguyên cung cấp trạng thái thật; phân biệt chưa chạy, lỗi, không có finding và search chưa cập nhật |
| Chọn revision cho học tập/Studio | ResourcePicker, Dialog, CitationChip | Hiện version đã ghim cho slide. Khoa, Tuấn và Đăng còn đối chiếu nhãn chất lượng và xử lý nguồn không còn; không tự lấy latest mỗi lần render |

Tên component kế thừa [design system](../../ui/design-system.md); cần đối chiếu khả năng props khi triển khai. Task này không sửa UI/token, không cam kết mock đã có diff citation, merge ba phía hay trạng thái proposal bền vững. Giao diện triển khai dùng nhãn tiếng Anh, bàn phím/focus, icon kèm chữ, loading/empty/error; backend vẫn kiểm quyền khi nút bị ẩn.

## Phần B — Nghiên cứu và đề xuất

Ngày cập nhật: 27/12/2026 · Người viết: Hải Đăng · Reviewer B: Từ Phúc Nguyên (`@donan2k5`) · Hạn gửi review: 30/12/2026. Phần B dùng yêu cầu SCRUM-320 và [mẫu chung](00-mau.md); chỉ bàn giải pháp và mô phỏng, không triển khai code, prototype hay benchmark.

### Căn cứ, phụ thuộc và mức kiểm chứng

Phần A đã vào `dev` qua [PR #46](https://github.com/KnowPathAI/knowpath-ai/pull/46) tại `e024048`. Phần B dựa trên phần A trong cùng tài liệu. Các phụ thuộc còn mở vẫn cần nhóm xác nhận.

| Loại thông tin | Cách hiểu trong phần B |
|---|---|
| Căn cứ đã đọc | HLD, DB/Flyway và UI trong repo; tài liệu chính thức/bài báo ở bảng nguồn. Đã đọc tài liệu không đồng nghĩa đã kiểm chứng phần mềm |
| Dữ liệu mô phỏng | S1/S2, P1–P3, r1–r4, kết quả extraction/merge/lint và các phép tính minh họa đều giả định, không phải kết quả chạy model |
| Đề xuất cho KnowPath | Các lựa chọn bên dưới phục vụ review; chưa trở thành contract, policy hay quyết định triển khai đã duyệt |
| Chưa có số đo | Độ đúng thực thể/liên kết/citation, tỷ lệ lint sai, token, chi phí, độ trễ và quy mô chịu tải chưa được đo trên KnowPath |

File tổng hợp người dùng cung cấp (`Tong_hop_luong_nghiep_vu_Wiki_Phien_ban_Do_thi_Lint_Research.md`, v1.0 ngày 27/12/2026) dùng làm đầu vào tình huống và danh sách phương án. Các nhận định kỹ thuật quan trọng được đối chiếu lại với nguồn gốc bên dưới; không coi mô tả công cụ tham khảo là năng lực sẵn có của KnowPath.

### Bảng quyết định nghiên cứu

Các cặp phương án được xét trên cùng đầu vào S1/S2 và r2 có ghi chú của U1. “Chọn” nghĩa là đề xuất ưu tiên cho dự án, không phải kết quả benchmark hoặc xác nhận thay chủ module.

| Quyết định | Phương án A | Phương án B | Tiêu chí so sánh | Lựa chọn và lý do | Hạn chế |
|---|---|---|---|---|---|
| D1 — Sinh/cập nhật Wiki | Sinh lại toàn bộ trang từ nguồn và nội dung hiện tại | Chỉ sinh lại phần bị ảnh hưởng, giữ phần khác; preview và kiểm base trước áp dụng | Giữ sửa tay, hỗ trợ citation, phạm vi diff, token/độ trễ cần đo, xử lý đổi cấu trúc | Ưu tiên B: nguồn chỉ đổi tỷ lệ ở mục bài A thì không cần thay định nghĩa/ghi chú U1; trang mới vẫn sinh toàn trang | Cần nhận diện vùng ổn định; chia sai vùng có thể bỏ sót phụ thuộc. Dự phòng A dưới dạng proposal toàn trang và review, không tự ghi đè |
| D2 — Trích xuất thực thể | Từ điển/alias và mẫu xác định; NER có tập nhãn cố định khi có dữ liệu phù hợp | LLM trả span, loại và đoạn bằng chứng theo schema đề xuất; đối chứng thêm mô hình NER nhãn mở | Khớp span/type tiếng Việt, khái niệm chuyên ngành, tái lập, dữ liệu gán nhãn, token/latency | Kết hợp: rule xử lý thuật ngữ/ID đã biết; LLM chỉ đề xuất phần chưa biết, bắt buộc kiểm span gốc. [spaCy](https://spacy.io/usage/rule-based-matching), [GLiNER](https://aclanthology.org/2024.naacl-long.300/) là căn cứ so sánh | Rule bỏ sót tên mới; model có thể sai loại/ngữ cảnh. Chưa chọn hay cài model; fallback giữ mention chưa ghép và cho người dùng đặt tên |
| D3 — Ghép thực thể trùng | Chuẩn hóa và ghép theo ID/alias đã được chấp nhận trong cùng workspace/type | Tạo cặp ứng viên theo tên/ngữ cảnh, dùng embedding hoặc bộ phân loại cặp rồi review | Precision ghép, recall, lỗi gộp nhầm, chi phí so cặp và khả năng tách lại | Ưu tiên A cho MVP; B hỗ trợ gợi ý khi tên khác nhưng gần nghĩa. [Ditto](https://arxiv.org/abs/2004.00584) nghiên cứu matching như phân loại cặp, không chứng minh điểm tương đồng đủ để tự merge | Alias cần quản lý; ngưỡng B phải hiệu chỉnh, chưa có giá trị sản xuất. Khi không chắc giữ hai entity; không tự nối bắc cầu qua chuỗi cặp yếu |
| D4 — Kho quan hệ | PostgreSQL: trang/revision và bảng cạnh có khóa workspace, target | Cơ sở dữ liệu đồ thị như Neo4j, quan hệ có kiểu và truy vấn đường đi | Transaction với revision, kiểm quyền, độ sâu truy vấn, vận hành và độ trễ cần đo | Chọn A theo HLD và V3 hiện tại. PostgreSQL có [recursive CTE](https://www.postgresql.org/docs/16/queries-with.html); Neo4j có [mẫu đường đi biến độ dài](https://neo4j.com/docs/cypher-manual/current/patterns/variable-length-paths/) | Không kết luận kho nào nhanh hơn khi chưa benchmark. Dự phòng khảo sát projection graph nếu truy vấn nhiều hop đo được không đạt mục tiêu sau tối ưu; cần quyết định kiến trúc riêng |
| D5 — Cập nhật cạnh | Parse lại toàn bộ Markdown của trang vừa lưu, thay tập cạnh của revision mới trong transaction | Theo dõi vùng thay đổi, chỉ thêm/bỏ các cạnh ở vùng đó | Tính đúng khi sửa/xóa/restore, idempotency, chi phí parse, độ phức tạp khôi phục | Chọn A cho MVP: trang được cập nhật từng phần nhưng tập wikilink của trang vẫn được parse lại đầy đủ. Graph đọc từ DB; không thêm graph worker | B dễ giữ cạnh cũ nếu đổi heading/xóa link; fallback full reconcile từ Markdown. Search index vẫn là luồng AI riêng |
| D6 — Hiển thị graph | Tái dùng canvas/layoutGraph hiện có, global/local view, bộ lọc và danh sách liên kết | Thay bằng thư viện graph chuyên dụng như Cytoscape.js, chọn layout phù hợp | Đọc nhãn, hỗ trợ bàn phím, giữ focus, hướng cạnh, tải dữ liệu và frame time | Ưu tiên A để khớp UI hiện có. [D3 force](https://d3js.org/d3-force) giải thích họ bố cục lực; [Cytoscape.js](https://js.cytoscape.org/#layouts) là phương án đối chứng khi cần layout/interaction khác | Không coi layout hiện tại là D3 hoặc đã đạt graph lớn. Dự phòng local view, giới hạn phạm vi và bảng cạnh; chỉ đổi thư viện khi có phép đo và được duyệt |
| D7 — Lint chất lượng | Quy tắc từ dữ liệu: resolve link, đích archived, degree, citation rỗng, base/scope | LLM đối chiếu claim, nguồn, điều kiện và hiệu lực để nêu thiếu căn cứ/nghi mâu thuẫn | Khả năng giải thích, coverage, false alarm, thời gian/chi phí và lỗi bỏ sót | Chạy A trước, B sau theo yêu cầu/job cho phạm vi cần đọc. [ALCE](https://aclanthology.org/2023.emnlp-main.398/) phân biệt chất lượng citation với tính đúng nội dung | Citation tồn tại không chứng minh hỗ trợ claim; model lỗi không phải PASS. Fallback báo phần chưa kiểm và review thủ công |
| D8 — Quan hệ ngữ nghĩa | Lấy cạnh điều hướng từ wikilink; quan hệ có nghĩa do người dùng xác nhận | LLM trích bộ chủ thể–quan hệ–đối tượng kèm bằng chứng và đề xuất duyệt | Provenance, hướng/kiểu quan hệ, tỷ lệ chấp nhận, lỗi diễn giải và chi phí lưu | Page Graph dùng A; B chỉ là mở rộng nghiên cứu, chưa ghi typed edge vào wiki_links. Cần kiểm từng phát biểu theo tinh thần [FActScore](https://aclanthology.org/2023.emnlp-main.741/) | V3 chưa có entity/claim/typed edge. Không biến cùng xuất hiện hoặc gần nhau trên canvas thành quan hệ đúng; fallback giữ bảng ứng viên trong báo cáo |

### Nguyên lý sinh Wiki và giữ bản sửa

Nguồn được tách thành các đoạn có định danh và vị trí. Với mỗi câu dự kiến đưa vào Wiki, giữ liên hệ đến đoạn hỗ trợ và điều kiện áp dụng. Ví dụ S1 nêu 80/20, S2 nêu 70/30 cho cùng bài A: trang phải nói rõ hai hướng dẫn khác nhau thay vì lấy trung bình thành 75/25. Giá trị 75/25 chỉ được dùng ở bước cập nhật khi S1b thực sự nêu nó. Cách xem claim và citation riêng tham khảo [ALCE](https://aclanthology.org/2023.emnlp-main.398/) và [FActScore](https://aclanthology.org/2023.emnlp-main.741/); đây là lựa chọn thiết kế, không tái sử dụng điểm benchmark của các bài báo.

Với D1, chia nội dung thành các vùng logic “định nghĩa”, “bài thực hành A”, “ghi chú cá nhân”. Chỉ vùng có nguồn thay đổi được đưa vào đề xuất sinh lại; kèm vùng lân cận để tránh mất ngữ cảnh. Ghi chú của U1 được bảo vệ trong lần đề xuất này. ID vùng ổn định và bản đồ vùng–nguồn là dữ liệu đề xuất; heading/offset có thể thay đổi nên không giả định V3 đã lưu được bản đồ đó.

Trước khi lưu, so ba phía: B là bản gửi AI, C là current đọc lại, D là proposal. So với B: vùng nào chỉ D đổi thì có thể đề xuất nhận; vùng chỉ C đổi thì giữ C; cả C và D đổi thì đánh dấu xung đột, kể cả model nói “tương đương”. Người dùng xem kết quả và xác nhận; core khóa trang, kiểm quyền/base/bản nguồn rồi mới nối revision. Đây là vận dụng ý tưởng [three-way merge của Git](https://git-scm.com/docs/git-merge), không gọi Git để quản lý dữ liệu Wiki và không bảo đảm phát hiện mọi mâu thuẫn ngữ nghĩa. [Khóa hàng PostgreSQL](https://www.postgresql.org/docs/16/explicit-locking.html) hỗ trợ tuần tự hóa ghi; kiểm base vẫn là logic service cần triển khai.

Vùng được đánh dấu giữ sửa tay có quy tắc bảo vệ riêng: dù C=B, nếu D xóa/sửa ghi chú U1 thì không tự nhận thay đổi đó. Preview phải nêu tác động và để U1 chọn giữ hoặc xác nhận thay rõ ràng. Không nhầm “không có sửa đồng thời” với “được phép xóa bản sửa đã có từ trước”.

| Cùng đầu vào S1b + P1/r2 | Sinh lại toàn trang | Cập nhật từng phần được đề xuất |
|---|---|---|
| Phạm vi AI xử lý | Toàn P1: định nghĩa, tỷ lệ và ghi chú | Mục bài A, nguồn S1b/S2a và ngữ cảnh cần thiết |
| Kết quả hợp lệ mong muốn | Giữ định nghĩa/ghi chú, thay C-A thành C-A2, vẫn nêu khác biệt với C-B | Cùng nội dung hợp lệ; vùng không đổi phải giữ nguyên |
| Lỗi cần bắt trong cùng phép thử | Mất ghi chú, bỏ C-B hoặc viết 75/25 là thống nhất | Bỏ sót câu tỷ lệ cũ ở mục khác; citation không được thay cùng câu |
| Cách so công bằng sau này | Cùng model/prompt version, source scope, base và giới hạn đầu ra; người chấm không biết phương án | Đo tỷ lệ giữ sửa tay, claim support, phát hiện xung đột và token/latency thực; chưa kết luận B rẻ hơn trước khi đo |
| Khi dùng phương án còn lại | Trang mới hoặc bố cục phải đổi lớn: cho xem proposal toàn trang | Không resolve được vùng hoặc thay đổi lan rộng: dừng patch nhỏ, chuyển review toàn trang; vẫn giữ revision cũ |

### Nguyên lý trích xuất và ghép thực thể

Mention là đoạn chữ xuất hiện trong nguồn; entity là đối tượng được định danh sau khi ghép. “Khả năng tổng quát hóa” và nhãn trang “Generalization” chỉ cùng entity khi có alias/ngữ cảnh được chấp nhận; hai từ đứng gần nhau không đủ căn cứ ghép.

1. Giữ nguyên văn bản gốc, chuẩn hóa Unicode/khoảng trắng và chữ hoa/thường để tạo khóa so sánh; không xóa dấu tiếng Việt hoặc sửa số liệu nguồn. Nếu chuẩn hóa làm đổi offset phải ánh xạ lại về đoạn gốc.
2. Rule/từ điển tìm mention đã biết; LLM hoặc NER nhãn mở đề xuất mention mới, type và vị trí. Kiểm lại rằng span tồn tại nguyên văn; span bịa hoặc loại ngoài danh sách không được chấp nhận. [spaCy](https://spacy.io/usage/rule-based-matching) mô tả cách ghép rule/model; [GLiNER](https://aclanthology.org/2024.naacl-long.300/) cung cấp một hướng NER nhãn mở để đối chứng, chưa được kiểm tiếng Việt/chuyên ngành trong task này.
3. Chỉ so các entity trong cùng W1 và loại tương thích. ID hoặc alias đã được xác nhận khớp thì dùng lại entity. Các trường hợp còn lại tạo cặp ứng viên theo tên/ngữ cảnh để reviewer quyết định; kiến trúc phân loại cặp tham khảo [Ditto](https://arxiv.org/abs/2004.00584). Chưa có tập gán nhãn nên chưa chốt model/ngưỡng hoặc tự merge theo cosine.
4. Giữ mention → entity → đoạn bằng chứng và quyết định ghép. Nếu đề xuất A≈B và B≈C chưa được duyệt, không tự suy A=C. Tách lại một lần ghép sai phải giữ định danh trang và lịch sử; schema alias/entity cần thiết kế riêng.

Ví dụ giả định: M1 “Overfitting” → E1; M2 “khả năng tổng quát hóa” → E2 nhờ alias đã duyệt trong bộ mẫu; M3 “kiểm định” → E3. “Tập huấn luyện” không được ghép với “tập kiểm định” dù cùng nói về chia dữ liệu. Phần [mô phỏng B](#phần-b--mô-phỏng-thủ-công) liệt kê đầy đủ thực thể và quan hệ để kiểm lại.

### Nguyên lý lưu và cập nhật quan hệ

Trong Page Graph, node là trang hoạt động, cạnh là wikilink của revision hiện tại. E_old là tập đích đã resolve ở r2, E_new là tập đích parse từ toàn Markdown ứng viên. Tính phần thêm `E_new − E_old`, phần bỏ `E_old − E_new` để giải thích diff; khi ghi r3 vẫn giữ tập link đầy đủ gắn r3 và giữ lịch sử r2. Link chưa tồn tại chỉ giữ token và MISSING_PAGE, không bịa target ID. Đổi quyền hoặc archive đích phải được lọc ngay khi đọc, kể cả Markdown nguồn không thay đổi.

Ví dụ E_old={P2,P3}, E_new={P2}: phần bỏ={P3}, phần thêm=rỗng. Nếu P3 chỉ bị archive thì Markdown vẫn có token P3 nhưng graph hiện tại loại node/cạnh; tập cạnh hoạt động khác tập token trong văn bản. Sau restore r2, P3 vẫn archived nên cạnh không tự trở lại. Backlink của P2 lấy link từ revision hiện tại, không đếm mỗi revision lịch sử như một backlink mới.

Quan hệ đề xuất “Overfitting làm giảm khả năng tổng quát hóa” có kiểu và bằng chứng khác với cạnh `P1 → P2` dùng điều hướng. Hai lớp được tách ở báo cáo mô phỏng; V3 `wiki_links` không có cột type/provenance để lưu quan hệ ngữ nghĩa. Nếu cần mở rộng, phải chốt schema và trạng thái chấp nhận cùng Minh/Nguyên trước triển khai.

PostgreSQL đáp ứng mô hình cạnh hiện tại bằng join/backlink và có recursive CTE cho duyệt nhiều bước; phải có giới hạn độ sâu, loại vòng lặp và scope quyền. Neo4j biểu diễn mẫu đường đi thuận tiện khi nghiên cứu truy vấn quan hệ sâu; đưa thêm kho sẽ phát sinh đồng bộ, quyền và vận hành. Các đặc tính này có căn cứ ở [PostgreSQL 16](https://www.postgresql.org/docs/16/queries-with.html) và [Cypher](https://neo4j.com/docs/cypher-manual/current/patterns/variable-length-paths/); quyết định giữ PostgreSQL xuất phát từ HLD, chưa phải kết luận hiệu năng hơn Neo4j.

### Nguyên lý hiển thị và kiểm chất lượng

Force layout xem node như điểm chịu lực kéo theo cạnh và lực đẩy để trải bố cục; vị trí không biểu diễn mức đúng của tri thức. [D3 force](https://d3js.org/d3-force) mô tả mô phỏng lực có thể render Canvas/SVG. Repo hiện có `layoutGraph` và canvas trong feature graph; phần B chỉ đề xuất tái dùng, không khẳng định chúng dùng thư viện D3. [Cytoscape.js](https://js.cytoscape.org/#layouts) hỗ trợ nhiều layout, kể cả vị trí đặt sẵn; việc thay engine cần phép đo và duyệt dependency riêng.

Trên cùng graph P1–P3, hai phương án phải giữ hướng cạnh, mở được trang và hiển thị đủ nhãn. So sánh thời gian mở local view, chọn node bằng bàn phím, độ chồng nhãn và độ trễ tương tác. Với graph lớn, ưu tiên lọc/local view, giữ focus và cung cấp bảng link/backlink; không hứa toàn bộ graph luôn chạy mượt. Không dùng màu làm dấu hiệu duy nhất; lớp phủ mastery thuộc người học và không được xuất ra graph công khai.

| Lớp lint | Có thể kết luận từ dữ liệu nào | Ví dụ trong bộ mẫu | Vai trò LLM và giới hạn |
|---|---|---|---|
| Xác định: link hỏng | Token + resolver cùng W1 + trạng thái trang hiện hành | P3 archived nhưng P1 còn `[[validation]]` → MISSING_PAGE | Không cần LLM; phải xét token chưa resolve, không chỉ cạnh đã có FK |
| Xác định: cô lập | Toàn tập cạnh được kiểm, không phải chỉ canvas đã lọc | Trang hoạt động có degree vào+ra=0 theo định nghĩa đề xuất ở A | Không cần LLM; định nghĩa ORPHAN vẫn chờ Minh/Đăng chốt |
| Xác định: thiếu tham chiếu hình thức | Vị trí claim đã được đánh dấu cần nguồn và citation map rỗng; hoặc chunk không còn | Claim có đánh dấu nhưng không có source/chunk hợp lệ | Không cần LLM để kiểm rỗng/tồn tại; nếu chưa có claim map thì chưa kiểm được toàn coverage |
| Ngữ nghĩa: citation không hỗ trợ | Câu Wiki và đúng đoạn nguồn, cùng phạm vi | Dùng C-DEF trang 4 để chứng minh tỷ lệ ở trang 5 | LLM đề xuất; reviewer xác minh. Citation tồn tại hoặc mở được không đồng nghĩa hỗ trợ |
| Ngữ nghĩa: mâu thuẫn | Hai claim, đơn vị, đối tượng, thời gian và điều kiện | Bài A cùng điều kiện: 80/20 so với 70/30 | Rule có thể phát hiện số khác; kết luận cùng phạm vi cần đọc ngữ cảnh, không tự chọn nguồn mới hơn |
| Nguồn đổi/lỗi thời | Có tín hiệu identity nguồn đổi; nội dung cũ và mới | S1b thay hướng dẫn 80/20 bằng 75/25 | Phát hiện nguồn đổi có thể xác định; việc claim còn đúng hay hết hiệu lực cần đối chiếu |
| Quyền/base không hợp lệ | Membership/scope/base version tại lúc đọc/ghi | D3 dựa r2 nhưng current đã r3 USER | Core từ chối áp dụng; không phải warning ngữ nghĩa có thể bỏ qua |

LLM phải trả vị trí, đoạn bằng chứng và lý do cho mỗi nghi vấn. Chưa đọc hết trang/nguồn, timeout hoặc hết quota thì ghi “chưa kiểm đủ”, không trả danh sách rỗng như đã PASS. [ALCE](https://aclanthology.org/2023.emnlp-main.398/) và [FActScore](https://aclanthology.org/2023.emnlp-main.741/) là căn cứ đánh giá support ở mức phát biểu; phần B không dùng LLM như người gán nhãn đúng tuyệt đối. V3 hiện chỉ hỗ trợ CONTRADICTION/OUTDATED/ORPHAN/MISSING_PAGE; loại thiếu nguồn, run/rule version và vòng đời Dismiss/Waive còn cần thiết kế. Bấm Fix hay tạo stub chưa đủ để resolved; phải kiểm lại đúng revision và căn cứ.

### Tích hợp với kiến trúc hiện có

| Chặng | Thành phần, dữ liệu và nơi lưu | Kiểm soát lỗi / khoảng trống |
|---|---|---|
| Nhận nguồn | Minh cung cấp S1/S2 INDEXED, chunk/locator/scope; metadata nguồn ở core/PostgreSQL, chunk ở AI/OpenSearch, file ở S3 | Nguồn chưa sẵn sàng hoặc thiếu quyền thì không gửi AI; identity bản nguồn/giữ chunk cũ chờ xác nhận |
| Đề xuất Wiki | Core gửi W1/P1/base, nguồn được phép và hướng dẫn qua AiEngineClient hoặc WIKI_UPDATE; AI gọi gateway của Nguyên rồi trả proposal/citation/link | AI không nối PostgreSQL, không gọi ngược nghiệp vụ core. Job nền dùng provider hệ thống, không đưa BYOK vào payload. Kho proposal bền vững chưa có |
| Xem và áp dụng | Web hiển thị diff/nguồn/xung đột; core kiểm lại quyền, source identity, base và job/attempt; nối revision/citation/link trong transaction | Model lỗi, base cũ hoặc người dùng từ chối: current không đổi. Publication liên quan về PENDING theo thiết kế DB; không coi latest là approved nội bộ |
| Graph và lint xác định | Core tính từ trang/link hiện tại; findings gắn page/version; UI nhận node/edge và finding được phép | Parse toàn trang khi lưu; archive đích kích hoạt kiểm trang trỏ tới; client refresh không thay quyền lúc đọc. Không thêm graph worker hoặc snapshot công bố |
| Lint ngữ nghĩa và tìm kiếm | AI xử lý job LINT, WIKI_INDEX qua RabbitMQ, trả event; core/job quản trạng thái/attempt | Worker retry theo HLD, hết lượt phát event.job.failed rồi DLQ. Core bỏ event trùng/lượt cũ. Index lỗi sau commit không xóa revision đã lưu |
| Học tập và sinh nội dung | Khoa/Tuấn gọi qua core với revision cụ thể; quiz/thẻ và slide_references giữ version | Quy tắc approved revision, quyền tạo/tải và tác động khi Wiki đổi vẫn cần xác nhận; không âm thầm chuyển nội dung cũ sang latest |

Căn cứ: [HLD mục 1, 4–6](../../hld.md), [thiết kế DB](../../db/design.md), [V2](../../../services/core/src/main/resources/db/migration/V2__sources_and_jobs.sql), [V3](../../../services/core/src/main/resources/db/migration/V3__chat_and_wiki.sql) và [V6](../../../services/core/src/main/resources/db/migration/V6__publication_and_generation.sql). Đây là nghiên cứu hợp đồng, không bổ sung endpoint, bảng hay migration trong task này.

### Sáu câu hỏi về cập nhật Wiki và đồ thị

Mô phỏng r1–r4 xét một trang có bước xem diff và xác nhận. **Cả sáu lựa chọn dưới đây đều chưa chốt.** Với mọi kênh ghi, Core cần kiểm quyền, phiên bản nguồn và revision gốc trước khi lưu thay đổi thành revision mới.

| Vấn đề | Phương án đối chiếu | Đề xuất để thảo luận | Người cần chốt |
|---|---|---|---|
| 1. Có nguồn mới | Luôn duyệt diff để kiểm soát nội dung, dễ tồn đọng khi nhiều nguồn đến cùng lúc | Tự áp dụng nếu xác định được vùng máy sinh và thay đổi không chạm phần sửa tay. Nếu vùng không rõ hoặc chồng lấn, giữ bản hiện hành và đưa diff cho người dùng. Nếu base hay nguồn đã đổi, tính lại trước khi xét tiếp | Đăng, Nguyên |
| 2. Ghi qua MCP | Hỏi xác nhận riêng cho mỗi lần gọi | Dùng quy tắc mục 1, bỏ lần hỏi riêng cho MCP. Kiểm cả scope và quyền workspace, từ chối nếu thiếu quyền. Ghi tác nhân và kênh vào lịch sử để truy vết thay đổi tự động | Đăng, Nguyên |
| 3. Nhiều trang | Ghi cả lô trong một giao dịch để tránh liên kết dở dang, nhưng một lỗi chặn cả lô | Chọn trang đang trích nguồn và trang khớp thực thể đã định danh. Xét thêm hàng xóm một bước qua wikilink nếu phát biểu liên quan thay đổi. Chỉ tạo trang khi đủ bằng chứng và chưa có đích tương ứng. Ghi riêng từng trang, báo kết quả từng mục và thử lại phần lỗi | Đăng |
| 4. Index và nhật ký | Dựng khi đọc để luôn theo dữ liệu hiện hành, đổi lại phải tổng hợp mỗi lần | Sau khi ghi thành công, Core cập nhật trang index trong Wiki của workspace từ các trang đang hoạt động. Dùng lịch sử revision trong PostgreSQL làm nhật ký theo thời gian gồm trang, tác nhân và tóm tắt. Loại revision của index khỏi tác vụ làm mới để tránh lặp. Nếu lỗi, dựng lại index từ trạng thái đã ghi | Đăng |
| 5. Node nguồn | Chỉ hiện trang để dễ đọc, mở citation riêng khi cần kiểm chứng | Thêm node theo ID nguồn và cạnh từ trang đến nguồn theo citation của revision hiện hành. Gộp citation cùng cặp, giữ locator để mở từng đoạn. Ẩn nguồn và cạnh khi thiếu quyền. Tách cạnh này khỏi wikilink khi tính ORPHAN để tránh che trang thiếu liên kết | Đăng, Minh |
| 6. Lọc và quản lý trang | Dùng đường dẫn làm đích, phải dò lại cạnh khi đổi tên hay chuyển thư mục | Lưu ID ổn định, tên, folder ID, tập tag và trạng thái. Lọc folder/tag chỉ đổi phần hiển thị. Đổi tên thì tìm backlink theo ID, tự sửa wikilink bằng revision và giữ nhãn tùy chỉnh. Di chuyển đổi folder, giữ cạnh theo ID và kiểm lại quyền. Khi xóa mềm, ẩn node và cạnh, giữ lịch sử và báo link hỏng cho trang trỏ tới | Đăng |

**Ca thử cho mục 3.** Nếu P1 sửa được còn P2 có đoạn sửa tay, chỉ ghi phần độc lập của P1. Nếu P1 cần liên kết tới P2 chưa tạo thành công, hoãn phần phụ thuộc đó. Index và nhật ký chỉ phản ánh phần đã ghi. Khi thử lại, kiểm kết quả theo mã lô, trang và phiên bản đầu vào để tránh tạo revision trùng. Nếu hai trang phải nhất quán ngay, cân nhắc ghi chung trong một giao dịch.

**Đăng, Minh và Nguyên cùng chốt nơi lưu.** Có thể giữ bản chụp đoạn nguồn cũ và locator theo revision để đọc lại độc lập, hoặc tham chiếu phiên bản nguồn bất biến để giảm lưu trùng. Cách sau cần quy định thời gian giữ nguồn khi chia lại chunk hoặc xóa nguồn. Với bản đề xuất, cần chọn giữa lưu theo lần chạy job và kho riêng theo trang cùng base revision để duyệt sau khi job kết thúc.

### Dữ liệu và kế hoạch đánh giá sau này

Đề xuất chuẩn bị bộ gán nhãn theo workspace/revision gồm: mention có span/type, cặp cùng/khác thực thể, wikilink đúng đích và có ích, claim–citation support và các vị trí có/không có lỗi theo từng rule. Có ca tiếng Việt có dấu, alias Anh–Việt, tên trùng khác nghĩa, archived target, nguồn đổi, nguồn khác phạm vi và dữ liệu không đủ bằng chứng. Minh cùng Đăng chuẩn bị nguồn/nhãn cấu trúc; việc mời Nguyên đối chiếu nhãn ngữ nghĩa là đề xuất đang chờ xác nhận, chưa phân công. Hai người gán độc lập, lưu bất đồng và chỉ dùng nhãn đã phân xử làm gold.

Tách train/dev/test theo cụm tài liệu/chủ đề và các bản cập nhật liên quan để tránh cùng nguồn cũ/mới rơi hai phía. Ngưỡng matching chọn trên dev, không điều chỉnh theo test. Giữ cùng nguồn, model/prompt/rule version, giới hạn context và phần cứng khi so các phương án; chia nhóm theo định dạng/ngôn ngữ và kích thước graph. Cỡ mẫu/ngân sách và tiêu chí đạt cần Nguyên/Minh chốt sau pilot, chưa có SLO sản xuất.

| Đầu ra cần đo | Đơn vị và công thức / cách đo | Điều phải công bố |
|---|---|---|
| Trích xuất entity | Một span+type: precision=TP/(TP+FP), recall=TP/(TP+FN), F1=2PR/(P+R); exact-span là chính, partial-span báo riêng | Số mention gold/dự đoán, ngôn ngữ/type và lỗi offset; không trộn span đúng nhưng type sai thành TP |
| Ghép trùng | Một cặp mention/entity: pair precision/recall/F1; thêm số lần gộp nhầm và tách nhầm | Tập cặp ứng viên, tỷ lệ coverage của bước tạo ứng viên; không chỉ chấm các cặp dễ |
| Đúng của wikilink | Một bộ `(workspace,page,revision,target)` được reviewer chấp nhận: precision/recall/F1 trên tập gold | Đích tồn tại chỉ là validity, chưa chứng minh link có ích. Báo riêng valid targets/tổng link và broken-link rate |
| Quan hệ ngữ nghĩa | Một bộ `(subject,type,object,evidence)` có đúng hướng/kiểu và được nguồn hỗ trợ | Chỉ đánh giá ứng viên nghiên cứu, không gọi đây là cạnh Page Graph đã lưu |
| Citation | Số claim cần nguồn được hỗ trợ/tổng claim cần nguồn; số cặp claim–citation thực sự hỗ trợ/tổng cặp được trích | Claim không đủ bằng chứng là nhãn riêng; coverage hình thức khác coverage support; ghi tiêu chí gán nhãn |
| Lint | Theo từng rule trên tập vị trí đã gán nhãn cả lỗi và không lỗi: precision, recall, F1; FDR=FP/(TP+FP); FPR=FP/(FP+TN) | “Cảnh báo sai trong số cảnh báo” là FDR; FPR cần TN từ mẫu không lỗi, không tính được chỉ bằng log findings. Dedupe cùng rule/revision/vị trí |
| Giữ sửa tay và xung đột | Số vùng U1 yêu cầu giữ còn nguyên/tổng vùng cần giữ; số xung đột đúng được phát hiện/tổng xung đột gold | So cùng base/current/proposal; parse/render Markdown không chứng minh nội dung được giữ đúng |
| Cập nhật graph/index | So tập node/cạnh với gold ở cùng revision; đếm duplicate/dangling edge, kết quả job cũ bị áp dụng; đo độ trễ commit→đọc graph và commit→search đúng version | Scope, thời điểm, tập version và lỗi; graph core khác index AI, không gộp hai độ trễ |
| Vận hành và UI | Token vào/ra, chi phí theo giá lúc đo, latency p50/p95, tỷ lệ lỗi/hủy; thời gian mở local view, chọn node, độ chồng nhãn | Cỡ trang/nguồn/graph, thiết bị, model/config và số lần lặp; không suy quy mô lớn từ ba node |

Công thức precision/recall/F1 và ý nghĩa TP/FP/FN/TN đối chiếu [scikit-learn: precision/recall](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_fscore_support.html) và [confusion matrix](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html). Mẫu số bằng 0 thì ghi N/A kèm lý do; số mẫu chưa được gán nhãn hoặc model không đánh giá phải báo riêng, không coi là TN. Không cộng tất cả rule thành một tỷ lệ nếu chưa nêu cách gộp.

### Nguồn và câu hỏi mở

Các nguồn sau được truy cập ngày 27/12/2026. Không sao chép benchmark của nguồn thành kết quả KnowPath; lựa chọn hệ thống là đề xuất của bản B.

| Nguồn chính thức / bài báo | Nhận định được hỗ trợ | Giới hạn áp dụng |
|---|---|---|
| [Git — git-merge](https://git-scm.com/docs/git-merge) | Dùng base và hai nhánh để đối chiếu thay đổi/xung đột | Ý tưởng merge văn bản; không xác minh ngữ nghĩa Wiki |
| [spaCy — Rule-based matching](https://spacy.io/usage/rule-based-matching) | Rule phù hợp mẫu/tập thuật ngữ rõ và có thể kết hợp model | Không chứng minh sẵn model phù hợp tiếng Việt/ML của KnowPath |
| [GLiNER, NAACL 2024](https://aclanthology.org/2024.naacl-long.300/) | NER nhãn mở dựa trên mô hình encoder là phương án ngoài NER tập nhãn cố định/LLM sinh tuần tự | Chỉ dùng làm đối chứng; chưa chọn checkpoint hoặc chạy thử |
| [Ditto — Deep Entity Matching, 2020](https://arxiv.org/abs/2004.00584) | Ghép thực thể có thể mô hình hóa thành phân loại cặp với mô hình ngôn ngữ | Cần dữ liệu nhãn và kiểm miền; không tự có alias hoặc ngưỡng phù hợp |
| [PostgreSQL 16 — WITH/recursive queries](https://www.postgresql.org/docs/16/queries-with.html) | Truy vấn quan hệ nhiều bước bằng đệ quy; cần xử lý vòng lặp/phạm vi | Không chứng minh tốc độ cho workload KnowPath |
| [PostgreSQL 16 — Explicit locking](https://www.postgresql.org/docs/16/explicit-locking.html) | Khóa hàng bảo vệ thao tác ghi đồng thời trong transaction | Không thay thế kiểm base, quyền và stale proposal |
| [Neo4j — Variable-length paths](https://neo4j.com/docs/cypher-manual/current/patterns/variable-length-paths/) | Biểu diễn/truy vấn đường đi có độ dài biến đổi | Không mặc định nhanh hơn PostgreSQL hoặc được HLD chấp nhận |
| [D3 — d3-force](https://d3js.org/d3-force), [Cytoscape.js — Layouts](https://js.cytoscape.org/#layouts) | Mô phỏng lực và lựa chọn engine/layout graph | Không chứng minh layout đang dùng là D3 hay graph lớn đạt yêu cầu |
| [ALCE, EMNLP 2023](https://aclanthology.org/2023.emnlp-main.398/) | Đánh giá câu trả lời có citation cần xét hỗ trợ bằng chứng bên cạnh chất lượng nội dung | Không dùng citation tồn tại làm bảo đảm đúng |
| [FActScore, EMNLP 2023](https://aclanthology.org/2023.emnlp-main.741/) | Xem xét hỗ trợ ở mức phát biểu nhỏ thay vì nhãn đúng/sai cả văn bản | Chưa tái hiện metric/model của nghiên cứu, không chuyển số đo miền khác sang KnowPath |
| [scikit-learn — precision/recall/F-score](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_fscore_support.html), [confusion matrix](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html) | Định nghĩa công thức và phân biệt các loại đếm | Chất lượng gold và đơn vị đánh giá phải do bộ dữ liệu KnowPath quy định |

| Câu hỏi cần chốt | Người trả lời / quyết định | Hạn và trạng thái |
|---|---|---|
| Các phụ thuộc còn mở trong phần A có làm đổi scope/quyền, định nghĩa ORPHAN hoặc cách đọc revision “đã duyệt” không | Minh, Khoa, Tuấn; Đăng cập nhật B theo A, Nguyên review giải pháp | Đối chiếu phụ thuộc 29/12/2026; chưa có phản hồi xác nhận được cung cấp |
| Source identity/locator/chunk lịch sử và kho proposal/vùng nội dung lưu ở đâu | Minh + Nguyên + Đăng | 29/12/2026; chưa chốt, cần trước thiết kế chi tiết/triển khai |
| D1–D8 và fallback nào được chấp nhận; model/schema/rule nào dùng ở pilot | Nguyên review B; Minh đối chiếu nguồn/DB; Đăng phụ trách Wiki | Gửi review trước 30/12/2026; lựa chọn hiện là đề xuất |
| Gold, người phân xử, ngân sách/cỡ mẫu, ngưỡng matching và tiêu chí đánh giá | Nguyên + Minh + Đăng | Đề nghị chốt kế hoạch trước pilot; chưa có số đo hoặc ngưỡng sản xuất |
| Lịch bảo vệ, phản biện, điểm và kết luận | Nguyên chấm B; Hải Đăng trình bày | Cuối sprint 06/01/2027 theo kế hoạch; chưa diễn ra, chưa điền điểm/approve |

## Minh chứng nghiên cứu

### Phần A — Sơ đồ và xác nhận phụ thuộc

Minh chứng nội dung: [bộ dữ liệu và citation](#bộ-dữ-liệu-mẫu-và-truy-nguyên-trích-dẫn), [bảng chức năng/quyền](#dữ-liệu-và-quyền-theo-chức-năng), [đối chiếu HLD/DB](#đối-chiếu-dữ-liệu-với-hld-và-thiết-kế-database), [luồng tạo](#luồng-tạo-trang-từ-hai-nguồn), [sửa/diff/restore](#luồng-sửa-xem-diff-và-khôi-phục), [nguồn đổi sau sửa tay](#nguồn-đổi-sau-khi-người-dùng-sửa-wiki), [graph](#node-edge-wikilink-và-backlink), [lint](#điều-kiện-cảnh-báo-lint-và-xử-lý-finding), [nhánh lỗi](#nhánh-lỗi-và-trách-nhiệm-xử-lý), [component phối hợp](#component-giao-diện-chung-cần-phối-hợp). [Work doc SCRUM-319](../../work/scrum-319-wiki-revisions-graph-lint.md).

Lập ngày 27/12/2026, cập nhật ngày 28/12/2026. [H1/H2, Nguyễn Hữu Minh Tuấn và Hải Đăng, 28/12/2026](https://bro73.atlassian.net/browse/SCRUM-319?focusedCommentId=10212) xác nhận cách chọn phiên bản cho slide. Các mục còn mở có hạn đối chiếu ngày 29/12/2026.

| Dữ liệu trao đổi | Bên gửi → bên nhận | Người xác nhận và ngày | Điểm đã thống nhất hoặc còn vướng |
|---|---|---|---|
| Source ID, identity bản nguồn, chunk_key, excerpt, trang/dòng và quyền; ví dụ S1a/C-A → S1b/C-A2 | Minh (source/ingestion/retrieval) → core/wiki và ai/wiki_agent | Minh — chưa xác nhận; ngày xác nhận chưa có; hạn 29/12/2026 | Minh [đề xuất](https://github.com/KnowPathAI/knowpath-ai/pull/46#pullrequestreview-6531608174) giữ mã đoạn, phiên bản nguồn và vị trí gốc. Nếu mất quyền hoặc không đọc được bản cũ, không mở đoạn mới thay thế. Cách lưu lịch sử còn mở. |
| Base version, attempt, ngữ cảnh nguồn và kết quả WIKI_UPDATE/WIKI_INDEX/LINT | core/wiki/job ↔ AI worker; kết quả quay qua event, không gọi ngược nghiệp vụ core | Minh + Nguyên — chưa xác nhận; ngày chưa có; hạn 29/12/2026 | HLD/V2 đã mô tả ranh giới; contract payload, kiểm base trước ghi và proposal chưa lưu cần đối chiếu |
| Model/quota, input đã lọc, proposal hoặc lỗi; job nền không dùng BYOK | core → ai/wiki_agent → gateway của Nguyên; response/event → core | Nguyên — chưa xác nhận; ngày chưa có; hạn 29/12/2026 | Chờ chuẩn hóa lỗi/chi phí, nhận biết đầu ra không hoàn tất và giới hạn phạm vi lint; không xem gateway fallback là bảo đảm thành công |
| M1 từ chat, thao tác ghi MCP, base version và sự xác nhận của người dùng | core/chat hoặc core/mcp của Nguyên → core/wiki | Nguyên + Hải Đăng — chưa xác nhận; ngày chưa có; hạn 29/12/2026 | Chờ quy tắc xác nhận ghi lên phần sửa tay, scope đọc/ghi, origin/author/source_message_id và xử lý thu hồi token |
| Phiên bản Wiki cho học tập và mastery cá nhân | core/wiki ↔ core/learning | [Hải Đăng trả lời Khoa ngày 28/12/2026](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10223) | Phía Wiki xác nhận có thể ghim revision cho Quiz và bài luyện tập. Chờ Khoa xác nhận tích hợp, tiêu chí chọn trang, thẻ và mastery trước 29/12/2026. |
| Trang và phiên bản dùng để tạo slide | core/wiki → core/generation | [H1/H2, Nguyễn Hữu Minh Tuấn và Hải Đăng, 28/12/2026](https://bro73.atlassian.net/browse/SCRUM-319?focusedCommentId=10212) | Core kiểm quyền đọc và trạng thái hoạt động của trang khi tạo job. Ghim trang và revision lúc bấm tạo, lưu vào `slide_references`. Không cần bước duyệt revision riêng. |
| Quyền tải slide/video | core/generation → người dùng | Tuấn và Hải Đăng, hạn 29/12/2026 | Còn mở cách xử lý khi membership hoặc quyền truy cập thay đổi trong lúc tạo hoặc trước khi tải. |
| Membership W1 và hành động đọc/ghi; bản công khai về PENDING sau save/restore | core/workspace của Tuấn → wiki/chat/mcp; wiki → workspace service | Tuấn + Nguyên — chưa xác nhận; ngày chưa có; hạn 29/12/2026 | Chờ ma trận vai trò theo hành động; chưa thêm Reviewer/Publisher; ranh giới kiểm duyệt công khai không đồng nhất với duyệt revision nội bộ |
| CitationChip/SidePanel, ResourcePicker, ConfirmDialog, trạng thái job và nhãn version | Đăng (UI chung/Wiki) ↔ Minh, Nguyên, Khoa, Tuấn | Hải Đăng và từng bên tích hợp — chưa xác nhận; ngày chưa có; hạn 29/12/2026 | Chờ locator nguồn, UX merge/restore và chọn revision chung. Mock UI không phải xác nhận contract backend |

#### Bất đồng cần xử lý

Các câu hỏi dưới đây còn mở. Hải Đăng cập nhật theo phản hồi và báo Minh những mục còn tồn đọng ngày 29/12/2026.

| Phụ thuộc và vấn đề | Đề xuất 1 | Đề xuất 2 | Người quyết định | Hạn xử lý | Kết quả hoặc trạng thái |
|---|---|---|---|---|---|
| Giữ nguồn/chunk cũ khi S1 được cập nhật | Giữ ID bản nguồn và chunk bất biến để citation r1/r2 mở đúng S1a | Dùng bản ghi nguồn mới cho S1b, giữ bản S1a và liên hệ thay thế; chưa có quan hệ thay thế trong V2 | Minh, đối chiếu cùng Đăng | 29/12/2026 | Chưa chốt; cần chọn cách lưu locator/excerpt và thời hạn lưu. Không bảo đảm provenance lịch sử trước khi có contract |
| Nguồn đổi sau sửa tay; proposal và đồng thời | Tạo proposal ngoài revision, người dùng review diff rồi core kiểm base để nối revision | Chỉ cập nhật phần không xung đột tự động, phần đụng bản sửa cần xác nhận | Hải Đăng + Nguyên; Minh duyệt ảnh hưởng dữ liệu/job | 29/12/2026 | Đề xuất dùng cách 1 cho tình huống bắt buộc; chưa chốt kho proposal bền vững, chưa cho tự động ghi đè |
| Revision “đã duyệt” cho học tập | Bên gọi chọn/ghim một revision, hiển thị finding và yêu cầu người có trách nhiệm xác nhận sử dụng | Bổ sung mô hình duyệt revision trước khi cho learning dùng | Khoa, cùng Hải Đăng; Minh duyệt nếu đổi schema | 29/12/2026 | Chưa chốt; schema hiện tại chỉ có current/latest, chưa đủ xác định approved; không đánh dấu mọi latest là đã duyệt |
| Quyền tải khi mất quyền đọc Wiki | Kiểm lại quyền đọc trang khi tải | Kiểm quyền riêng trên đầu ra đã tạo | Tuấn và Hải Đăng | 29/12/2026 | Còn mở chính sách tải slide/video. Việc kiểm quyền không thay đổi revision đã ghim. |
| Quyền thao tác từ Wiki/chat/MCP | Dùng role workspace hiện có: OWNER/ADMIN/EDITOR ghi, VIEWER đọc; MCP thêm scope | Thêm quyền theo hành động và workflow duyệt riêng trước khi ghi | Tuấn + Nguyên, Minh review A | 29/12/2026 | Chưa chốt ma trận; phân tích dùng cách 1 có nhãn đề xuất, không xem role mới trong file tổng hợp là policy |
| Định nghĩa ORPHAN | Không có cạnh vào và ra trong Page Graph W1 | Không có cạnh vào; báo no-outlinks thành rule khác | Hải Đăng, Minh review A | 29/12/2026 | Đề xuất cách 1 và công bố định nghĩa; chưa thống nhất, cần tránh lấy graph đang lọc làm toàn scope |
| Thiếu nguồn và vòng đời lint | Thêm loại finding và metadata run/revision phù hợp bằng migration mới ở task triển khai | Giữ V3; trả báo cáo thiếu nguồn chưa lưu, chỉ lưu bốn kind hiện có | Minh + Hải Đăng; Nguyên đối chiếu semantic lint | 29/12/2026 | Chưa chốt; phần A chỉ ra giới hạn, không gán thiếu nguồn thành CONTRADICTION cho hợp schema |

#### Đối chiếu điều kiện duyệt và bàn giao

| Điều kiện SCRUM-319 | Minh chứng / cách kiểm trên tài liệu | Trạng thái 27/12/2026 |
|---|---|---|
| Người dùng, mục tiêu, phạm vi và phần chưa xử lý | Đọc phần phạm vi và đối chiếu với task; phần B/SCRUM-320 không được chỉnh | Đã mô tả trong bản phân tích |
| Mỗi chức năng có đầu vào, bên cung cấp, đầu ra, bên dùng, quyền và nơi lưu | Theo các dòng trong bảng chức năng và đối chiếu bảng HLD/DB | Đã mô tả; ma trận quyền mới còn chờ bên liên quan |
| Một bộ dữ liệu đi xuyên hai nguồn → Wiki/citation/revision/graph/lint | Lần C-DEF/C-A/C-B từ bảng nguồn qua r1/r2, đổi C-A2 ở r3 và quay lại nội dung r2 bằng r4 | Mô phỏng, chưa phải kết quả chạy ứng dụng |
| Sơ đồ thành công, nhánh lỗi, bên xử lý và trạng thái sau lỗi | Sơ đồ tạo; sơ đồ sửa/diff/restore; bảng nhánh lỗi | Đã mô tả; cả ba sơ đồ đã parse và render SVG bằng Mermaid 11.4.1 qua Chromium headless; chưa chạy luồng sản phẩm |
| Giữ bản sửa, phát hiện link hỏng, quay lại revision cũ | Bảng 10 bước: ghi chú U1 được giữ, P3 archived sinh MISSING_PAGE, r4 không xóa r3 | Mô phỏng; restore không tự hoàn nguyên nguồn hay trang đích |
| Tên/ngày xác nhận và hai phương án khi chưa chốt | Bảng phụ thuộc và câu hỏi chưa chốt ngay trên | Chưa đạt xác nhận thực tế; cần phản hồi và bằng chứng trước 29/12/2026 |
| Gửi review A trước 30/12/2026 | Một PR tài liệu vào dev, Refs: SCRUM-319, work doc, request Minh | Kết quả gửi và kiểm tra GitHub ghi ở PR/Evidence; nội dung dòng này không thay bằng chứng đã gửi |
| Evidence/Reviewer và In Review | Evidence phải gồm link PR và link đúng phần A của phiên bản cần duyệt; đối chiếu Reviewer Jira với @mingsensei | Reviewer trên Jira là Hồng Minh Dương. Kiểm tra lại Evidence trước khi gửi duyệt lại. |

Mẫu bàn giao Evidence sau khi có PR: link PR của SCRUM-319, kèm link `docs/research/sprint-1/03-hai-dang.md` tại commit được review với anchor `#phần-a--phân-tích-module` và `#phần-a--sơ-đồ-và-xác-nhận-phụ-thuộc`. Không dùng PR mẫu #45 làm bằng chứng hoàn thành SCRUM-319. Reviewer A phản hồi trong một ngày làm việc; không tự ghi nhận approve, merge hoặc Done.

### Phần B — Mô phỏng thủ công

**Mô phỏng — chưa kiểm chứng thực nghiệm.** Toàn bộ nguồn, trang, entity, kết quả AI, finding và số tính minh họa trong mục này là giả định. Không gọi model hoặc chạy pipeline sản phẩm. Bí danh W1/U1/S1/P1/E1/Q1 không phải UUID, schema mới hay seed đã nạp.

#### Hai tài liệu đầu vào và trang Wiki có trích dẫn

Kế thừa nguyên bộ mẫu của phần A tại commit đã dẫn, gồm workspace W1 “Nhập môn ML”, người sửa U1, P1 `overfitting`, P2 `generalization`, P3 `validation`. P2/P3 có trang hoạt động trước khi tạo P1. Để đặt nghi vấn mâu thuẫn, giả định hai hướng dẫn cùng bài thực hành A và chưa có bằng chứng khác kỳ/đối tượng áp dụng.

| Nguồn giả định | Định danh đoạn và vị trí | Nội dung nguyên văn dùng trong mô phỏng |
|---|---|---|
| S1a — `ml-notes.pdf`, INDEXED | `s1-a-p4-c2`, trang 4, mục 2.1 | “Overfitting là mô hình khớp quá mức dữ liệu huấn luyện, làm giảm khả năng tổng quát hóa.” |
| S1a — cùng tài liệu | `s1-a-p5-c1`, trang 5 | “Trong bài thực hành A, tách 80% để huấn luyện và 20% để kiểm định.” |
| S2a — `lab-a.md`, INDEXED | `s2-a-l8-c1`, mục “Chia dữ liệu”, dòng 8–9 | “Trong bài thực hành A, tách 70% để huấn luyện và 30% để kiểm định.” |
| S1b — bản cập nhật S1 | `s1-b-p5-c1`, trang 5 | “Bài thực hành A dùng 75% để huấn luyện, 25% để kiểm định; thay hướng dẫn 80/20 trước đây.” |

P1/r1 do AI đề xuất và U1 chấp nhận lưu có nội dung mẫu:

> # Overfitting
>
> Overfitting là mô hình khớp quá mức dữ liệu huấn luyện, làm giảm khả năng tổng quát hóa. [C-DEF] Xem [[generalization]].
>
> ## Bài thực hành A
>
> S1 hướng dẫn chia 80% huấn luyện, 20% kiểm định [C-A]; S2 hướng dẫn 70% huấn luyện, 30% kiểm định [C-B]. Chưa chốt tỷ lệ áp dụng vì hai nguồn đang khác nhau. Xem [[validation]].

| Citation | Câu/claim được dẫn | Đoạn nguồn hỗ trợ | Trạng thái qua các revision |
|---|---|---|---|
| C-DEF | Định nghĩa và tác động đến tổng quát hóa | S1a / `s1-a-p4-c2`, trang 4 | Giữ trong r1–r4 nếu đoạn này không đổi và còn được phép đọc |
| C-A | Q1: bài A có hướng dẫn 80/20 từ S1a | S1a / `s1-a-p5-c1`, trang 5 | Có ở r1/r2; r3 thay bằng C-A2; r4 khôi phục nội dung r2 nhưng phải báo nguồn cũ |
| C-B | Q2: bài A có hướng dẫn 70/30 từ S2a | S2a / `s2-a-l8-c1`, dòng 8–9 | Giữ ở r1–r4; không bỏ chỉ vì S1 đổi |
| C-A2 | Q3: S1b đổi hướng dẫn bài A thành 75/25 | S1b / `s1-b-p5-c1`, trang 5 | Chỉ đưa vào r3 sau review; không sửa citation lịch sử của r1/r2 |

“Chưa chốt tỷ lệ” là cách trình bày khác biệt nguồn, không phải một tỷ lệ mới tự suy ra. Muốn mở lại C-A phải có cơ chế giữ chunk/locator S1a; khi thiếu cơ chế hoặc mất quyền, core báo giới hạn, không mở C-A2 giả làm C-A. Bảng lưu trữ hiện tại và khoảng trống đã được nêu trong phần B, không giả định có bảng SourceRevision.

#### Thực thể, claim và quan hệ trong cùng bộ mẫu

**Mô phỏng — chưa kiểm chứng thực nghiệm.** Tập alias dưới đây là dữ liệu gán sẵn để minh họa resolver, không phải kết quả model khám phá hoặc sự xác nhận của chủ module.

| Mention / vị trí | Entity logic và loại | Trang tương ứng / quyết định ghép | Căn cứ và giới hạn |
|---|---|---|---|
| “Overfitting” trong S1a trang 4 | E1, concept | P1 `overfitting`; nhãn trùng sau chuẩn hóa | Match từ điển trực tiếp; mention không tự tạo entity trùng |
| “khả năng tổng quát hóa” trong S1a trang 4 | E2, concept | P2 `generalization`; alias Anh–Việt được gán sẵn | Không ghép chỉ nhờ tên gần E1; cần bảng alias/ngữ cảnh |
| “kiểm định” trong S1a trang 5 và S2a dòng 8–9 | E3, concept | P3 `validation`; gán sẵn theo ngữ cảnh chia dữ liệu | Không merge với “huấn luyện”; cùng xuất hiện không có nghĩa cùng entity |
| “bài thực hành A” trong S1a/S2a | E4, exercise | Cùng W1 và cùng bài A theo giả định; chưa có trang riêng | E4 là đối tượng trong báo cáo nghiên cứu, không tự thêm node Page Graph |
| Các số 80/20, 70/30, 75/25 | Giá trị của Q1/Q2/Q3, không phải ba entity mới | Không tạo trang hoặc merge số liệu | Phải giữ nguồn, vai trò phần trăm và phạm vi; số khác nhau không tự đủ chứng minh mâu thuẫn |
| “leakage” trong ghi chú cá nhân U1 ở r2 | Mention chưa ghép, do người dùng thêm | Không tạo entity/quan hệ có căn cứ nguồn chỉ từ ghi chú | Giữ nguyên ghi chú; nếu chuyển thành claim kiến thức phải bổ sung bằng chứng |

| Quan hệ | Chủ thể → đích và bằng chứng | Lớp / cách lưu đề xuất |
|---|---|---|
| L1, L2 | P1→P2 từ `[[generalization]]`; P1→P3 từ `[[validation]]` | Page Graph: `wiki_links` gắn revision, core resolve và lọc quyền/trạng thái |
| H1 | E1 → “làm giảm” → E2, C-DEF | Quan hệ ngữ nghĩa ứng viên; cần chấp nhận và schema riêng, không lưu “làm giảm” vào wiki_links |
| H2, H3 | E4 có hướng dẫn tỷ lệ Q1 do S1a nêu, Q2 do S2a nêu | Hai claim có provenance trong báo cáo; không nhập thành một giá trị duy nhất |
| H4 | Q1 ↔ Q2 có dấu hiệu khác nhau cùng phạm vi; sau cập nhật là Q3 ↔ Q2 | Nghi vấn CONTRADICTION cần review; chưa phải typed edge đã được lưu |

Page Graph của r1/r2 có đúng ba node P1/P2/P3 và hai cạnh, không thêm node entity logic hoặc file nguồn:

```mermaid
flowchart LR
    P1["P1 Overfitting - r2"] -->|wikilink| P2["P2 Generalization"]
    P1 -->|wikilink| P3["P3 Validation"]
```

Quan hệ ngữ nghĩa được vẽ riêng để giải thích bằng chứng, **chưa phải graph production hoặc schema đã có**:

```mermaid
flowchart LR
    E1["E1 Overfitting"] -.->|"lam giam - C-DEF - ung vien"| E2["E2 Tong quat hoa"]
    E4["E4 Bai thuc hanh A"] -.->|"S1a / C-A"| Q1["Q1 80/20"]
    E4 -.->|"S2a / C-B"| Q2["Q2 70/30"]
    Q1 -.->|"nghi mau thuan - can review"| Q2
```

#### Các bước từ nguồn đến cập nhật và khôi phục

| Bước | Đầu vào cụ thể | Quy tắc hoặc phép tính | Đầu ra dự kiến | Giải thích |
|---|---|---|---|---|
| 1. Lấy ngữ cảnh | W1/U1, S1a/S2a INDEXED và các chunk ở bảng nguồn | Core kiểm quyền; chỉ gửi đoạn và locator được phép; kiểm identity nguồn | AI nhận ba đoạn thuộc hai tài liệu, chưa có P1/r1 | Chưa đủ nguồn/quyền thì dừng, không sinh nội dung từ trí nhớ model để lấp chỗ trống |
| 2. Nhận diện mention | Định nghĩa, tỷ lệ và tên bài A trong ba đoạn | Rule/alias gán sẵn tạo E1–E4; kiểm span nguyên văn; đối chiếu type/scope | Danh sách thực thể/claim như bảng trên | Mô phỏng không chứng minh rule/model đạt recall hoặc precision thực tế |
| 3. Đối chiếu claim | Q1=(A,train=80,validation=20); Q2=(A,70,30) | Mỗi cặp cộng 100%; giả định cùng phạm vi A; chênh tỷ lệ train=10 điểm phần trăm | Nghi vấn CONTRADICTION kèm C-A/C-B; không tự chọn bên đúng | Cùng tổng 100% chỉ hợp lệ số học, không làm hai hướng dẫn thống nhất |
| 4. Đề xuất và lưu lần đầu | Ba đoạn, E1–E4, P2/P3 tồn tại, proposal P1 | U1 xem nội dung/citation và chấp nhận; core kiểm lại rồi ghi revision/link/citation trong transaction | P1/r1 AI, L1/L2; graph có 3 node, 2 cạnh; finding CONTRADICTION gắn r1 | Graph không chứa H1–H4 như cạnh production |
| 5. Người dùng sửa | r1; U1 thêm “Ghi chú cá nhân: kiểm tra leakage trước khi tăng độ phức tạp.” | Save base 1; khóa trang và so base=current | r2 USER, nguyên câu nguồn/citation/link cộng ghi chú; r1 còn nguyên | Đánh giá lại lint r2; không chuyển kết quả cũ sang r2 như đã chạy |
| 6. Nguồn đổi | S1b nêu 75/25, thay hướng dẫn S1a; base r2 có ghi chú | Vùng bị ảnh hưởng là “Bài thực hành A”; D1 chọn cập nhật vùng đó, giữ C-B và ghi chú | Proposal D3: Q1→Q3, C-A→C-A2; current vẫn r2 | Nguồn mới không tự ghi đè Wiki đã được người dùng sửa |
| 7. So và chấp nhận | B=r2 gửi AI; C=r2 hiện tại; D=D3 | Bản hiện tại không đổi; preview cho U1; core kiểm lại quyền/source/base dưới khóa | Sau U1 đồng ý: r3 AI; 75/25 so với 70/30; chênh train=5 điểm phần trăm | Nghi vấn vẫn còn vì 5≠0; không dùng ngưỡng chênh lệch để tự hết mâu thuẫn |
| 8. Reconcile/index | Toàn Markdown r3, token P2/P3, tập cạnh r2 | E_old=E_new={P2,P3}: thêm/bỏ đều rỗng; lưu hai link cho r3; yêu cầu WIKI_INDEX | Graph vẫn 3 node/2 cạnh; search cập nhật riêng theo job/version | Nội dung đổi không nhất thiết làm graph đổi; index lỗi không xóa r3 |
| 9. Đích bị lưu trữ | P3 archived, P1/r3 còn token `[[validation]]` | Core lọc node/edge không hoạt động và kiểm lại token ở trang trỏ tới | Graph hoạt động 2 node/1 cạnh P1→P2; MISSING_PAGE trên r3 | Không xóa token hoặc làm đích giả để báo link hợp lệ; P1/P2 không cô lập vì còn cạnh |
| 10. Restore | U1 chọn r2 khi current r3; xem diff và xác nhận | Core kiểm base 3, thêm version tiếp theo với origin ROLLBACK/restored_version=2 | r4 chứa nội dung r2 và ghi chú; r1–r3 giữ nguyên; P3 vẫn archived | C-A trở lại bản cũ nên cần OUTDATED; MISSING_PAGE vẫn còn; không rollback nguồn hoặc archive đích |
| Ca lỗi: sửa đồng thời | D3 dựa r2 nhưng U1 đã lưu r3 USER trong lúc AI chạy | Base D3≠current; so ba phía, không áp dụng D3 chỉ bằng tăng version | Giữ r3 USER, proposal phải hợp nhất/xem lại; chưa tạo r4 từ kết quả cũ | Đây là nhánh độc lập với r3 AI ở dòng 7; không ghép hai lịch sử thành một |
| Ca lỗi: gateway hoặc chunk cũ mất | AI timeout hoặc C-A không còn đọc lại đúng S1a | Không coi danh sách finding rỗng là PASS; không dùng C-A2 để mở citation cũ | Current giữ nguyên, báo kiểm chưa đủ/thiếu bằng chứng | Retry theo loại đồng bộ/job trong HLD; không tự báo proposal thành công |
| Đổi kết quả: khác phạm vi | Biến thể riêng S2 nêu tỷ lệ 70/30 cho “bài thực hành B”, không phải A | Điều kiện cùng đối tượng áp dụng không còn; không so tỷ lệ của A với B như một claim | Không phát CONTRADICTION cho đúng cặp Q1/Q2 biến thể này chỉ vì 80≠70 | Các finding link/nguồn khác giữ theo dữ liệu của chúng; không suy cả trang không lỗi |

Luồng áp dụng đề xuất trong mô phỏng:

```mermaid
flowchart TD
    A["S1b + S2a + base r2 + ghi chu U1"] --> B["Core kiem quyen va nguon; gui context cho AI"]
    B --> C["AI de xuat doi muc bai A; giu ghi chu va C-B"]
    C --> D{Dau ra va bang chung hop le?}
    D -->|Khong| X["Bao loi/chua kiem du; current khong doi"]
    D -->|Co| E["Web hien diff; U1 chon phan giu va xac nhan"]
    E --> F{Core kiem lai quyen, source identity va base}
    F -->|Base cu hoac nguon doi| Y["Khong ap dung; giu current; merge va xac nhan lai"]
    F -->|Dat| G["Transaction noi revision + citation + link"]
    G --> H["Core doc graph tu DB; lint dung revision"]
    G --> I["AI index qua job; core nhan event dung attempt"]
    I -->|Index loi| J["Wiki da luu; search chua cap nhat"]
    H --> K["Web hien version va finding; khong tu dong dong nghi van"]
```

#### Cảnh báo và điều kiện kiểm lại

| Thời điểm / finding giả định | Bằng chứng | Hành động và kết quả cần phân biệt |
|---|---|---|
| r1/r2: CONTRADICTION | C-A nêu 80/20, C-B nêu 70/30, cùng phạm vi theo giả định | Mở nguồn để xác minh; chưa được đánh dấu sự thật sai tuyệt đối, không tự sửa số |
| r3: CONTRADICTION | C-A2 nêu 75/25, C-B vẫn 70/30 | Kiểm lại đúng r3, khác biệt vẫn còn; không đóng finding r2 chỉ vì đã có proposal |
| r3 sau archive: MISSING_PAGE | Token validation còn, target P3 archived | U1 chọn đích khác hoặc tạo trang có nguồn; tạo stub chỉ sửa tồn tại đích, chưa chứng minh đủ nội dung |
| r4: OUTDATED và MISSING_PAGE | Nội dung trở về S1a trong khi S1b đã thay hướng dẫn; P3 vẫn archived | Giữ lịch sử và nhãn phiên bản, kiểm lại nguồn/link; không báo restore đã xử lý tất cả cảnh báo |
| Biến thể bỏ C-B khỏi r3 | Claim 70/30 còn nhưng không có citation gắn với nó | Rule phát hiện thiếu tham chiếu nếu có claim map; LLM kiểm mức hỗ trợ. V3 chưa có kind thiếu nguồn nên đây là kết quả báo cáo đề xuất, không bịa bản ghi DB |

#### Phép tính minh họa chỉ số

**Mô phỏng — chưa kiểm chứng thực nghiệm.** Các số dưới đây tính bằng tay từ nhãn và dự đoán được dựng sẵn để giải thích chỉ số. Đây không phải kết quả LLM, gold đã được reviewer ký hoặc benchmark.

Ví dụ liên kết dùng một fixture đánh giá riêng: bổ sung trang P4 `optimizer` đang hoạt động nhưng không liên quan đến câu đang xét. Gold của P1 là {P2,P3}; một đầu ra giả định dự đoán {P2,P3,P4}. Khi đó TP=2, FP=1, FN=0: precision=2/3≈66,7%, recall=2/2=100%, F1=4/5=80%. Cả ba đích đều tồn tại nên link validity=3/3=100%; không được dùng con số này thay cho precision liên kết có ích. Bỏ link P4 trong một đầu ra khác thì precision/recall đều 100% trên fixture nhỏ đó, chưa chứng minh sản phẩm đạt 100%.

Với lint, xét riêng rule CONTRADICTION trên sáu cặp được dựng độc lập; “có lỗi” ở đây nghĩa là cần báo nghi vấn cùng phạm vi theo gold mô phỏng:

| Cặp giả định / cùng rule | Gold có nghi vấn cần báo | Dự đoán giả định có cảnh báo | Loại đếm |
|---|---|---|---|
| K1: bài A cùng điều kiện, 80/20 và 70/30 | Có | Có | TP |
| K2: bài A cùng điều kiện, 75/25 và 70/30 | Có | Không | FN |
| K3: 80/20 cho bài A, 70/30 cho bài B | Không | Có | FP |
| K4: hai nguồn cùng nêu 80/20 cho bài A | Không | Không | TN |
| K5: ghi chú cá nhân không khẳng định tỷ lệ so với hướng dẫn bài A | Không | Không | TN |
| K6: hai tỷ lệ khác nhau nhưng có bằng chứng áp dụng cho hai giai đoạn không chồng nhau | Không | Không | TN |

TP=1, FP=1, FN=1, TN=3; tổng sáu cặp. Precision=1/2=50%, recall=1/2=50%, F1=50%. **FDR=1/(1+1)=50%**: một nửa cảnh báo phát ra là sai trên fixture. **FPR=1/(1+3)=25%**: một phần tư mẫu không lỗi bị báo. Không thể tính FPR nếu chỉ thu hai cảnh báo mà không gán nhãn các cặp không cảnh báo. Với tập không có cảnh báo, mẫu số FDR bằng 0 thì ghi N/A, không báo 0% sai.

#### Đối chiếu nghiệm thu và chuẩn bị bảo vệ

| Yêu cầu SCRUM-320 | Minh chứng / giới hạn |
|---|---|
| Mỗi quyết định chính có hai phương án, cùng tiêu chí, lựa chọn/giới hạn/fallback | Bảng D1–D8 và các mục nguyên lý; lựa chọn là đề xuất chờ review A/B |
| Hai nguồn mâu thuẫn → Wiki/citation/entity/relation/graph/lint; nguồn đổi sau sửa tay | Bộ nguồn, nội dung P1, bảng thực thể/quan hệ, ba sơ đồ và bảng bước r1–r4 |
| Thay đầu vào làm đổi kết quả có giải thích | Biến thể bài A→B không còn đủ căn cứ báo cùng cặp mâu thuẫn; archive P3 làm graph từ 3 node/2 cạnh thành 2 node/1 cạnh |
| Chỉ số và số liệu không giả làm kết quả thực | Kế hoạch gán nhãn/đánh giá; fixture link 2/3 và lint FDR/FPR 50%/25% có nhãn mô phỏng ngay cạnh |
| Nguồn gốc nhận định và cách tích hợp | Bảng nguồn chính thức/bài báo; bảng core/AI/web/job, dữ liệu cần bổ sung và câu hỏi chưa chốt |
| Review, Evidence và work doc | [Work doc SCRUM-320](../../work/scrum-320-wiki-generation-graph-quality.md); PR riêng vào dev, Refs: SCRUM-320, nhờ Nguyên review; chưa kiểm/cập nhật được Jira |
| Bảo vệ và điểm cuối sprint | Kế hoạch dưới đây; giữ ba câu hỏi và mẫu biên bản/kết quả hiện có bên dưới, chưa điền phản hồi hoặc điểm thay reviewer |

Kế hoạch 15 phút: 0–5 phút trình bày D1–D8 và vì sao khớp HLD; 5–10 phút theo bảng r1–r4, chỉ ra base conflict, graph sau archive và phép tính FDR/FPR; 10–15 phút trả lời ba câu hỏi ở mục bảo vệ. Chuẩn bị lập luận cho PostgreSQL so với graph database, cách giữ hai phát biểu khác nhau có nguồn, và merge bảo vệ sửa tay. Đây là kế hoạch, chưa phải biên bản buổi bảo vệ.

Sau buổi bảo vệ, ghi câu hỏi thực tế, câu trả lời, nhận xét và việc bổ sung vào **Biên bản phản biện**. Nguyên chấm đủ rubric 100 điểm theo [mẫu chung](00-mau.md#phiếu-chấm), dẫn nhận xét Minh về A và điền kết luận vào **Kết quả bảo vệ**; không tự chấm trong task này. Từ 80/100 và giải thích được nguyên lý cốt lõi mới đạt; 65–79 cần bổ sung/giải trình lại; dưới 65 nghiên cứu lại. Chưa có điểm hoặc chưa bảo vệ thì chưa kết luận đạt.

Evidence sau khi có PR gồm link PR SCRUM-320 và link đúng commit/phần B + minh chứng B. Cập nhật thêm biên bản, điểm, kết luận và việc còn mở sau bảo vệ. Không dùng PR mẫu hoặc xác nhận mô phỏng làm bằng chứng nghiệm thu thực tế.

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
