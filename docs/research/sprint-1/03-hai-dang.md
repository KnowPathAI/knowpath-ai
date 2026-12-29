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
