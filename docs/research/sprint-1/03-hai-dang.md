# Wiki và đồ thị tri thức

Hải Đăng · [S1.06 · SCRUM-319](https://bro73.atlassian.net/browse/SCRUM-319) do Minh duyệt · [S1.07 · SCRUM-320](https://bro73.atlassian.net/browse/SCRUM-320) do Nguyên duyệt · [Kế hoạch](README.md)

Đối chiếu đủ mục **Việc cần làm** của [phần A](https://bro73.atlassian.net/browse/SCRUM-319) và [phần B](https://bro73.atlassian.net/browse/SCRUM-320). Các gợi ý dưới đây chỉ là điểm bắt đầu.

## Phần A — Phân tích module

Ghi rõ người dùng, mục tiêu, chức năng trong phạm vi và ngoài phạm vi. Tách từng chức năng nếu một module có nhiều luồng.

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| wiki | Đoạn nguồn, bản sửa và liên kết hiện có | Trang Wiki, revision, trích dẫn, đồ thị và cảnh báo lint | Minh cung cấp nguồn, Nguyên cung cấp gateway, Khoa và Tuấn dùng trang đã duyệt |

### Dữ liệu và quyền theo chức năng

Mỗi chức năng có một dòng. Dùng dữ liệu giả định có thể theo dõi từ đầu vào đến đầu ra, ghi rõ ai được phép thực hiện và nơi kiểm tra quyền.

| Module / chức năng | Dữ liệu mẫu đầu vào | Đầu ra dự kiến | Điều kiện truy cập và nơi kiểm tra | Khi bị từ chối |
|---|---|---|---|---|
| … | … | … | … | … |

### Tình huống cần phân tích

Mô tả khi nguồn thay đổi sau khi người dùng đã sửa Wiki. Đề xuất cách giữ bản sửa, phát hiện liên kết hỏng và cho phép quay lại phiên bản trước. Liệt kê component giao diện chung cần phối hợp.

Bổ sung một ví dụ dữ liệu cụ thể, sơ đồ luồng thành công, một ca lỗi và bên chịu trách nhiệm xử lý. Với mỗi phụ thuộc, ghi người xác nhận và điểm còn bất đồng.

## Phần B — Nghiên cứu và đề xuất

Ngày cập nhật: 27/12/2026 · Người viết: Hải Đăng · Reviewer B: Từ Phúc Nguyên (`@donan2k5`) · Hạn gửi review: 30/12/2026. Phần B dùng yêu cầu SCRUM-320 và [mẫu chung](00-mau.md); chỉ bàn giải pháp và mô phỏng, không triển khai code, prototype hay benchmark.

### Căn cứ, phụ thuộc và mức kiểm chứng

Phần A/SCRUM-319 đang ở [PR #46](https://github.com/KnowPathAI/knowpath-ai/pull/46), chưa merge tại lúc lập bản B. Dữ liệu và luồng kế thừa từ [phần A tại commit 71e5f0b](https://github.com/KnowPathAI/knowpath-ai/blob/71e5f0bd0b52c4f223236c35343f25bcf0d3db5d/docs/research/sprint-1/03-hai-dang.md#phần-a--phân-tích-module). Nhánh B tạo từ `dev`, giữ nguyên phần A và minh chứng A hiện có trên `dev`; không đưa commit của A vào PR này. Sau khi A được review, cần đối chiếu lại các đề xuất B trước khi chốt và merge.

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

### Dữ liệu và kế hoạch đánh giá sau này

Đề xuất chuẩn bị bộ gán nhãn theo workspace/revision gồm: mention có span/type, cặp cùng/khác thực thể, wikilink đúng đích và có ích, claim–citation support và các vị trí có/không có lỗi theo từng rule. Có ca tiếng Việt có dấu, alias Anh–Việt, tên trùng khác nghĩa, archived target, nguồn đổi, nguồn khác phạm vi và dữ liệu không đủ bằng chứng. Minh cùng Đăng chuẩn bị nguồn/nhãn cấu trúc; Nguyên đối chiếu nhãn ngữ nghĩa. Hai người gán độc lập, lưu bất đồng và chỉ dùng nhãn đã phân xử làm gold.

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
| Phần A sau review có đổi scope/quyền, định nghĩa ORPHAN hoặc cách đọc revision “đã duyệt” không | Minh, Khoa, Tuấn; Đăng cập nhật B theo A, Nguyên review giải pháp | Đối chiếu phụ thuộc 29/12/2026; chưa có phản hồi xác nhận được cung cấp |
| Source identity/locator/chunk lịch sử và kho proposal/vùng nội dung lưu ở đâu | Minh + Nguyên + Đăng | 29/12/2026; chưa chốt, cần trước thiết kế chi tiết/triển khai |
| D1–D8 và fallback nào được chấp nhận; model/schema/rule nào dùng ở pilot | Nguyên review B; Minh đối chiếu nguồn/DB; Đăng phụ trách Wiki | Gửi review trước 30/12/2026; lựa chọn hiện là đề xuất |
| Gold, người phân xử, ngân sách/cỡ mẫu, ngưỡng matching và tiêu chí đánh giá | Nguyên + Minh + Đăng | Đề nghị chốt kế hoạch trước pilot; chưa có số đo hoặc ngưỡng sản xuất |
| Lịch bảo vệ, phản biện, điểm và kết luận | Nguyên chấm B; Hải Đăng trình bày | Cuối sprint 06/01/2027 theo kế hoạch; chưa diễn ra, chưa điền điểm/approve |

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
