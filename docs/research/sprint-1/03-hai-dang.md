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
