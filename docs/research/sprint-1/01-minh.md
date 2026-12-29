# Nguồn tài liệu và truy xuất

Minh · [S1.02 · SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315) do Nguyên duyệt · [S1.03 · SCRUM-316](https://bro73.atlassian.net/browse/SCRUM-316) do Hải Đăng duyệt · [Kế hoạch](README.md)

Đối chiếu đủ mục **Việc cần làm** của [phần A](https://bro73.atlassian.net/browse/SCRUM-315) và [phần B](https://bro73.atlassian.net/browse/SCRUM-316). Các gợi ý dưới đây chỉ là điểm bắt đầu.

## Phần A — Phân tích module

Ghi rõ người dùng, mục tiêu, chức năng trong phạm vi và ngoài phạm vi. Tách từng chức năng nếu một module có nhiều luồng.

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| source | File, workspace, thẻ | Mã nguồn và trạng thái | Tuấn xác nhận quyền và thư mục |
| job | Mã nguồn và yêu cầu xử lý | Mã job, tiến độ, kết quả hoặc lỗi | Nguyên đối chiếu RabbitMQ, Khoa nhận thông báo |
| ingestion | Job và vị trí file | Đoạn văn có vị trí gốc và vector | Nguyên cung cấp gateway, Đăng cần vị trí để trích dẫn |
| retrieval | Truy vấn và tập nguồn được phép | Đoạn liên quan, điểm và vị trí gốc | Nguyên dùng cho chat, Tuấn xác định quyền |

### Dữ liệu và quyền theo chức năng

Mỗi chức năng có một dòng. Dùng dữ liệu giả định có thể theo dõi từ đầu vào đến đầu ra, ghi rõ ai được phép thực hiện và nơi kiểm tra quyền.

| Module / chức năng | Dữ liệu mẫu đầu vào | Đầu ra dự kiến | Điều kiện truy cập và nơi kiểm tra | Khi bị từ chối |
|---|---|---|---|---|
| … | … | … | … | … |

### Tình huống cần phân tích

Theo dấu một đoạn văn từ lúc tải file đến khi xuất hiện trong câu trả lời. Nếu cùng job được gửi hai lần, làm sao tránh nhân đôi dữ liệu?

Bổ sung một ví dụ dữ liệu cụ thể, sơ đồ luồng thành công, một ca lỗi và bên chịu trách nhiệm xử lý. Với mỗi phụ thuộc, ghi người xác nhận và điểm còn bất đồng.

## Phần B — Nghiên cứu và đề xuất

**Luồng theo đề xuất dự án** là chia theo cấu trúc cha–con (parent–child), tìm đoạn con bằng BM25 và vector đặc song song, gộp hạng bằng RRF rồi chấm lại bằng cross-encoder. Dùng BM25 riêng làm mốc so sánh. Các tham số bên dưới cần thử trên dữ liệu tiếng Việt.

#### Đọc PDF

| Phương án | Khả năng giữ vị trí | Chi phí và lỗi | Khi dùng |
|---|---|---|---|
| Trích chuỗi toàn trang | Có trang, khó tách hai cột | Ít bước, thứ tự chữ có thể sai | Văn bản đơn giản, dự phòng khi thiếu tọa độ |
| Đọc khối chữ và tọa độ | Giữ trang, khung và thứ tự đọc đã hiệu chỉnh | Cần nhận diện cột, đầu trang và bảng | Mặc định cho PDF có lớp chữ |
| OCR theo trang | Phải ánh xạ khung ảnh về trang | Tốn thêm xử lý, dễ nhầm dấu và chữ số | Trang quét không có chữ dùng được |

Theo [hướng dẫn trích văn bản của PyMuPDF](https://pymupdf.readthedocs.io/en/latest/recipes-text.html), thứ tự lưu trong PDF có thể khác thứ tự đọc. Đề xuất giữ nguyên chuỗi gốc cùng trang và tọa độ, tạo riêng chuỗi chuẩn hóa cho tìm kiếm. Với trang hai cột, nhóm theo cột trước khi đọc từ trên xuống. Nếu không phân biệt được cột, gắn cờ kiểm tra. Chỉ OCR trang thiếu chữ, tránh ghép hai lần cùng nội dung. Nếu không còn đoạn đủ tin cậy thì báo lỗi parse.

#### Cắt ở đâu để Chat còn đủ ngữ cảnh?

Với S7, tạm đếm theo khoảng trắng. Cửa sổ cố định 6 từ, bước 6, chạy xuyên trang tạo ba đoạn “Lịch thi KPA101 ngày 12/05. Lịch”, “học KPA101 phòng B2. Thi thử” và “KPA101 ngày 09/05.”. Đoạn hai lẫn phòng học với thi thử, đoạn ba mất loại kỳ thi. Mốc trang phải đi theo từng phần văn bản.

Nếu coi từng dòng độc lập là một mục, ta giữ được C1, C2, C3 như phần A. Trong tài liệu dài, lấy tiêu đề làm ngữ cảnh, gom các câu cùng mục trên cùng trang đến giới hạn, giữ tiêu đề bảng kèm hàng dữ liệu. Tách mục quá dài ở ranh giới câu trước khi dùng cửa sổ cứng. Phương án này cần phát hiện bố cục đúng. Khi tiêu đề không đáng tin, quay về cửa sổ theo trang và lưu khoảng ký tự gốc.

Mục cha giữ tiêu đề và ranh giới trong một phiên bản nguồn. Mỗi đoạn con lưu khóa cha, khóa đoạn, trang và khoảng ký tự gốc. Với S7, ba mục P1, P2, P3 lần lượt chứa C1, C2, C3, không thêm từ vào ba dòng. Một mục dài có thể chứa nhiều đoạn con. Cả hai nhánh tìm trên cùng tập đoạn con. Chỉ lấy thêm tiêu đề cha cùng phiên bản và phạm vi khi có, không tự kéo cả trang hay đoạn bên cạnh vào Chat. Trích dẫn trỏ về phần văn bản con làm bằng chứng.

#### Kích thước và phần chồng lấn

| Cấu hình thử | Bước dịch khi đầy | Lợi ích | Rủi ro |
|---|---|---|---|
| 128 token, chồng 0 | 128 | Mỗi đoạn ít chủ đề, dễ chỉ vị trí | Câu trả lời qua ranh giới bị tách |
| 256 token, chồng 32 | 224 | Giữ phần cuối cho câu nối tiếp | Lặp nội dung, phải loại đoạn trùng |
| 384 token, chồng 64 | 320 | Giữ thêm giải thích dài | Dễ lẫn nhiều ý, tốn ngữ cảnh Chat |

Bắt đầu với trần 256 token gồm cả tiêu đề. Chỉ lặp tối đa 32 token trong cùng mục khi cần cắt, không lặp qua hai mục độc lập. Đếm bằng tokenizer của model, dành chỗ cho tiền tố và token đặc biệt. Với S7 giữ riêng ba mục, chồng 0. So sánh từng yếu tố bằng cách giữ 256 và đổi chồng 0/32/64, sau đó giữ chồng 32 và đổi trần 128/256/384. Đo tỷ lệ bằng chứng nằm trọn trong một đoạn và số token lặp bên cạnh Recall@K.

#### Biểu diễn ý nghĩa

Embedding biến câu hỏi và đoạn thành hai dãy số trong cùng không gian. Sau khi chuẩn hóa độ dài về 1, cộng tích từng cặp tọa độ cho biết hướng nào gần nhau hơn. Hai câu khác từ vẫn có thể cùng hướng. Một mã phòng ngắn có thể bị chìm trong chủ đề chung của đoạn.

| Model | Số chiều và giới hạn đầu vào theo model card | Chi phí vector float32 mỗi đoạn | Cách thử |
|---|---|---|---|
| [BGE-M3](https://huggingface.co/BAAI/bge-m3) | 1024, tối đa 8192 token | 4096 byte | Dùng dense, tách riêng nhánh BM25 |
| [Multilingual E5 base](https://huggingface.co/intfloat/multilingual-e5-base) | 768, tối đa 512 token | 3072 byte | Thêm `query: ` và `passage: ` theo loại đầu vào |

Ưu tiên BGE-M3 vì [gateway AI](../../../services/ai/README.md) đã có cấu hình tương ứng và [bài báo](https://arxiv.org/abs/2402.03216) mô tả huấn luyện đa ngôn ngữ. Chưa có bằng chứng model nào thắng trên tài liệu môn học tiếng Việt của nhóm. Thử E5 khi dung lượng hoặc thời gian tạo vector vượt ngân sách, với cùng đoạn và câu hỏi. Đổi model cần tạo lại cả chỉ mục vector và dùng đúng model phía truy vấn.

#### Tìm ứng viên

| Cách | Tín hiệu dùng để xếp | Ca dễ sai | Dự phòng |
|---|---|---|---|
| BM25 | Từ khớp càng hiếm càng có giá trị. Lặp nhiều cho thêm ít điểm dần, có hiệu chỉnh độ dài | Hỏi diễn đạt khác, không chung từ | Bổ sung ứng viên vector |
| Vector | So hướng của vector câu hỏi với vector đoạn | Gần chủ đề nhưng sai mã hoặc ngày. Tìm gần đúng có thể bỏ sót | Giữ ứng viên BM25 và đối chiếu tìm chính xác trên tập nhỏ |
| Kết hợp | Hợp hai danh sách theo chunkId rồi thưởng cho thứ hạng cao | Cả hai cùng chọn sai hoặc phải đợi nhánh chậm | Hạ xuống BM25 có lọc khi embedding lỗi, ghi nhận lần chạy suy giảm |

Đề xuất chuẩn hóa Unicode NFC và chữ thường trên cả tài liệu lẫn truy vấn, giữ mã học phần và ngày có dấu gạch. Thử tách theo khoảng trắng so với ghép từ nhiều âm tiết tiếng Việt trên cùng tập nhãn. Tách trắng thuận tiện cho B2 nhưng “học phí” có thể khớp “lịch học”. Thử thêm trường bỏ dấu với trọng số thấp cho câu hỏi gõ thiếu dấu, theo dõi nhầm nghĩa. Không sửa văn bản hiển thị làm bằng chứng.

#### Gộp thứ hạng

Điểm BM25 phụ thuộc thống kê tập văn bản, cosine phụ thuộc góc giữa hai vector. Cộng trực tiếp có thể để một nhánh chi phối vì thang điểm lớn hơn.

- Chuẩn hóa min–max từng nhánh rồi lấy trung bình giữ được khoảng cách điểm. Một ngoại lệ làm co các điểm còn lại. Khi mọi điểm bằng nhau, cần quy ước riêng cho mẫu số 0.
- [RRF trong OpenSearch 2.19](https://docs.opensearch.org/2.19/search-plugins/search-pipelines/score-ranker-processor/) cộng `1 / (k + hạng)` theo từng danh sách có mặt đoạn đó. Hạng bắt đầu ở 1. Chọn thử k = 60, hòa điểm thì ưu tiên chunkId tăng dần. Đoạn vắng đóng góp 0.

Chọn RRF làm mốc kết hợp vì dễ tính lại từng đóng góp. Đổi lại, thắng sát nút và thắng cách biệt đều được tính hạng 1. Nếu mã học phần bị đẩy xuống, thử k nhỏ hơn hoặc trọng số BM25 cao hơn trên tập phát triển. Giữ nguyên cấu hình khi đánh giá cuối.

#### Chấm lại sau RRF để làm gì?

Sau RRF, dùng [cross-encoder](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html) trên từng cặp câu hỏi và đoạn trong top 20. Mô hình đọc chung hai văn bản nên có thể xét tương tác giữa các từ. Chi phí tăng theo số cặp. Nếu top 20 thiếu hẳn bằng chứng, sửa cách chia hoặc tìm ứng viên trước.

Để đo riêng tác dụng của cross-encoder, đối chiếu với thứ tự RRF trên cùng ứng viên. So MRR, Recall@3 và p95. Khi chấm lại quá hạn, đề xuất trả thứ tự RRF kèm cờ suy giảm và thống kê riêng lượt này. Dù xếp hạng cao, Chat vẫn phải kiểm tra đoạn có trả lời đúng thuộc tính được hỏi. Thiếu căn cứ thì báo thiếu thông tin.

#### Tích hợp dự kiến

1. Worker ghi vào OpenSearch văn bản để tìm từ khóa, vector, workspace, nguồn, phiên bản, khóa cha, chunkId, trang và khoảng ký tự của đoạn con. Ghi phiên bản tokenizer và cấu hình chia cùng bản parse để tái lập. Dùng `KPA_LLM_EMBED_MODEL` thống nhất cho tài liệu và truy vấn.
2. Với Chat, AI kiểm token do Core ký. Với Research chạy nền, AI nhận phạm vi từ job tin cậy do Core tạo, không dùng lại token ngắn hạn. Lọc theo workspace và đúng từng cặp nguồn, phiên bản được phép. Thử Lucene HNSW cho vector và đặt [bộ lọc trong truy vấn k-NN](https://docs.opensearch.org/2.19/vector-search/filter-search-knn/efficient-knn-filtering/) để tránh lấy hết suất ứng viên từ nguồn bị cấm. Áp cùng bộ lọc cho BM25. Kiểm mapping và số chiều trên [bản OpenSearch local](../../../infra/docker-compose.yml) trước khi triển khai.
3. Lấy tối đa 20 đoạn mỗi nhánh, gộp theo khóa đoạn bằng RRF. Chấm lại tối đa 20 đoạn đứng đầu bằng cross-encoder, lưu riêng hạng và điểm từng bước. Loại trùng theo khoảng văn bản cùng phiên bản, giữ các vị trí khác nhau nếu cần dẫn nhiều trang. Trả tối đa 3 đoạn đủ căn cứ trong ngân sách token. Ví dụ Q1 chỉ lấy một đoạn.
4. Nếu token Chat sai, thiếu phạm vi, tập được phép rỗng hoặc bộ lọc không áp được thì dừng. Không tự mở rộng ra toàn workspace. Khi chỉ nhánh vector lỗi, cho phép BM25 trên cùng phạm vi. Ghi mã lần chạy, cấu hình, độ trễ, số ứng viên và loại lỗi, tránh ghi nội dung học tập.

#### Kế hoạch đánh giá sau Sprint 1

Đề xuất chọn 30 tài liệu có quyền sử dụng, gồm đề cương, lịch học và bài giảng dạng scan hoặc nhiều cột. Soạn 120 câu tiếng Việt, mỗi nhóm 20 câu về mã chính xác, diễn đạt lại, thiếu dấu, thông tin qua ranh giới đoạn, nhầm giữa hai phiên bản và câu không có đáp án. Hai người gắn nhãn độc lập theo nguồn, trang và khoảng chữ bằng chứng rồi xử lý bất đồng. Chia theo tài liệu thành tập phát triển và tập kiểm tra độc lập, giữ các phiên bản cùng tài liệu ở cùng phía.

- Cố định tập nguồn được phép, nhãn và câu hỏi khi so BM25, vector và RRF. Thay lần lượt cách đọc, chia, model, cách gộp, rồi chấm lại. Ánh xạ đoạn trả về về khoảng bằng chứng gốc để không thưởng hai lần cho đoạn chồng nhau.
- Recall@K cho một câu bằng số bằng chứng chuẩn khác nhau được phủ trọn trong top K chia tổng số bằng chứng chuẩn. Lấy trung bình theo câu có đáp án tại K = 1, 3, 5, 20. MRR lấy trung bình nghịch đảo hạng đúng đầu tiên, trượt tính 0. Báo riêng theo nhóm và so chênh lệch trên từng cặp câu.
- Với câu không có đáp án, báo tỷ lệ trả lời khi thiếu căn cứ. Kiểm riêng tỷ lệ dẫn đúng trang và số đoạn trái quyền trả về. Chỉ một đoạn trái quyền cũng phải dừng triển khai. Thử thêm mất quyền giữa truy vấn, ẩn nguồn và nguồn trùng mã ở W2.
- Cố định máy, phiên bản, số luồng và kích thước chỉ mục. Chạy cùng danh sách xáo thứ tự ba lượt mỗi cấu hình, tách cache lạnh và nóng. Tính p50 và p95 từ lúc AI nhận truy vấn đến khi trả đoạn, ghi riêng embedding, tìm kiếm, gộp và chấm lại. Báo cả timeout và độ trễ đầu cuối của Chat riêng để tránh gán thời gian sinh câu cho retrieval.

#### Chi phí lập chỉ mục lại

**Mô phỏng — chưa kiểm chứng thực nghiệm.** Với một chuỗi liên tục 10.000 token, cửa sổ 256, chồng 32, số cửa sổ là `1 + ceil((10000 − 256) / 224) = 45`. Có 44 ranh giới nên phải nhúng 11.408 token nếu không đệm. Riêng vector BGE-M3 float32 chiếm `45 × 1024 × 4 = 184.320` byte trước đồ thị, văn bản, metadata và bản sao. Chia theo mục có thể cho số khác.

| Thay đổi | Làm lại | Có thể giữ |
|---|---|---|
| Đổi k RRF hoặc số đoạn trả Chat | Chạy lại đánh giá truy vấn | Chỉ mục hiện tại |
| Đổi analyzer BM25 | Lập lại trường từ khóa trên tài liệu cũ | Vector nếu đầu vào embedding không đổi |
| Đổi model | Nhúng toàn bộ, tạo mapping và chỉ mục mới | Văn bản và vị trí gốc |
| Đổi OCR hoặc cách chia | Parse lại nếu đổi OCR, chia lại, nhúng và index lại đoạn bị ảnh hưởng | File gốc, bản parse nếu chỉ đổi chia |

Đo từ lúc phát job đến khi tìm thấy đủ đoạn. Ghi trang/phút, token thực gửi kể cả retry, giây CPU/GPU, dung lượng và đỉnh dung lượng lúc giữ hai bản. Tính phí dịch vụ bằng số token nhân đơn giá theo token. Với model local dùng giờ máy nhân giá giờ. Cộng lưu trữ và truyền dữ liệu, tránh tính hai lần cùng tài nguyên. Báo theo 1.000 trang và toàn kho. Chạy song song hai phiên bản, chuyển sau khi kiểm số đoạn, quyền và chất lượng. Nếu lỗi, quay lại cặp model và chỉ mục cũ trước khi dọn.

### Nguồn và câu hỏi mở

Các liên kết ở từng quyết định mô tả cơ chế và giới hạn kỹ thuật. [Lucene BM25Similarity](https://lucene.apache.org/core/9_12_1/core/org/apache/lucene/search/similarities/BM25Similarity.html) là căn cứ cho IDF bên dưới. Cửa sổ 256/32, k = 60, số ứng viên và bộ câu hỏi là lựa chọn thử nghiệm của bài này. Chưa chạy benchmark trên dữ liệu KnowPath.

| Câu hỏi | Người dự kiến trả lời | Hạn đề xuất | Trạng thái |
|---|---|---|---|
| Ngân sách p95 và số token Chat còn dành cho bằng chứng là bao nhiêu? | Nguyên và Minh | 29/12/2026 | Chờ |
| Khi một đáp án cần hai trang, gắn nhãn từng bằng chứng thế nào? | Hải Đăng và Minh | 29/12/2026 | Chờ |
| Kho nào được phép dùng làm tập kiểm tra và ngân sách index lại là bao nhiêu? | Minh | 30/12/2026 | Chờ |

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

**Mô phỏng — chưa kiểm chứng thực nghiệm.** Dùng nguyên ba dòng S7 ở phần A. Mỗi dòng là một mục riêng. Chọn top 1 cho câu Q1 “lịch thi”. Điểm sau đây được tính tay trên ba đoạn, chưa chạy model hoặc OpenSearch.

**Quy ước gắn nhãn Q1.** Giả định người hỏi muốn ngày thi chính thức của KPA101. Chỉ C1 (12/05) đúng vì C3 là thi thử (09/05) và C2 nói về phòng học. Giữ nguyên truy vấn “lịch thi” cho cả hai nhánh. Ý định này chỉ dùng để chấm kết quả.

#### Từ văn bản đến điểm từng nhánh

Tách chữ thường theo khoảng trắng, bỏ dấu chấm cuối, giữ dấu gạch trong ngày. Mỗi đoạn dài 5 từ. Với N = 3 đoạn, df là số đoạn chứa từ, `IDF = ln(1 + (N − df + 0,5)/(df + 0,5))`. Dùng dạng BM25 minh họa nhân IDF với `tf × (k1 + 1) / (tf + k1 × (1 − b + b × độ dài / độ dài trung bình))`, k1 = 1,2 và b = 0,75. Từ có mặt đúng một lần nhận hệ số 1. Không kỳ vọng điểm tuyệt đối khớp engine.

“lịch” có ở C1, C2. “thi” có ở C1, C3. Mỗi từ có df = 2 nên IDF = ln(1,6) ≈ 0,4700. Các vector hai chiều giả định đều có độ dài 1. Q1 = (1, 0) nên cosine bằng tọa độ đầu.

| Đoạn | Vị trí | Từ khớp | BM25 và hạng | Vector giả định | Cosine và hạng |
|---|---|---|---|---|---|
| C1 | Trang 1 dòng 1 | lịch, thi | 0,9400 · 1 | (0,8 / 0,6) | 0,8 · 2 |
| C2 | Trang 1 dòng 2 | lịch | 0,4700 · 2 | (0 / 1) | 0 · 3 |
| C3 | Trang 2 dòng 1 | thi | 0,4700 · 3 | (1 / 0) | 1 · 1 |

Dấu / trong vector ngăn hai tọa độ. Hòa điểm BM25 thì C2 đứng trước C3 theo mã. Giữ cả ba ứng viên vector, kể cả điểm 0.

#### Theo dấu kết quả

**Mô phỏng — chưa kiểm chứng thực nghiệm.** Cộng trước khi làm tròn sáu chữ số.

| Bước | Đầu vào cụ thể | Quy tắc hoặc phép tính | Đầu ra dự kiến | Giải thích |
|---|---|---|---|---|
| 1 | W1, S7, Q1 | Core kiểm quyền đọc và INDEXED, AI kiểm token | C1, C2, C3 | Chỉ S7 được chọn |
| 2 | Ba dòng PDF | Giữ từng mục với trang, dòng và khóa | Ba đoạn 5 từ | Mỗi dòng tự đủ nghĩa |
| 3 | Hai từ Q1 | Cộng IDF từ khớp | C1, C2, C3 | C1 chứa cả hai |
| 4 | Vector Q1 | Tích vô hướng với từng vector đơn vị | C3, C1, C2 | Thi thử thắng nếu chỉ dùng vector |
| 5 | C1 hạng 1 và 2 | 1/61 + 1/62 | 0,032522 · hạng 1 | Cao ở cả hai |
| 6 | C3 hạng 3 và 1 | 1/63 + 1/61 | 0,032266 · hạng 2 | Chỉ khớp một từ |
| 7 | C2 hạng 2 và 3 | 1/62 + 1/63 | 0,032002 · hạng 3 | Nói về lịch học |
| 8 | Các ứng viên sau RRF | Cross-encoder đọc Q1 cùng từng đoạn | Giả định C1 đạt 0,91, C3 đạt 0,37 và C2 đạt 0,08 | Minh họa thứ tự sau chấm lại, chưa chạy model |
| 9 | Top 1 | Kiểm căn cứ và quyền trước khi phát và lưu | S7, C1, trang 1, “Lịch thi KPA101 ngày 12/05.”, RRF 0,032522, điểm chấm lại giả định 0,91 | M5 trả ngày 12/05 kèm [1] theo ý định giả định |
| 10 | Ẩn S7 rồi hỏi lại Q1 | Giao tập chọn {S7} với nguồn còn hiệu lực | [] cho cả hai nhánh, không có hạng 1 | Chat yêu cầu chọn lại nguồn, không dùng lại M5 dù C1 còn trong chỉ mục |

**Độ nhạy.** Nếu đổi cách phá hòa để BM25 xếp C3 thứ 2 và C2 thứ 3, C3 và C1 cùng đạt 1/61 + 1/62. Khi đó quy tắc phá hòa cuối chọn C1. Chỉ cần bỏ nhánh BM25 thì C3 lên đầu. Đây là lý do cần xem cả loại kỳ thi trước khi trả lời. Trong thực tế, nếu chưa rõ người hỏi muốn kỳ thi nào, Chat nên hỏi lại. Các chỉ số dưới đây chỉ đánh giá hai nhánh và RRF, không dùng điểm chấm lại giả định.

#### Cùng một bộ câu hỏi tiếng Việt

**Mô phỏng — chưa kiểm chứng thực nghiệm.** Nhãn đúng được chọn theo ý định trước khi tính hạng. Mỗi ô liệt kê từ hạng cao xuống thấp. BM25 chỉ lấy đoạn có từ khớp. Vector dùng tích vô hướng, RRF dùng k = 60 như trên.

| Câu hỏi | Nhãn | Vector hỏi | BM25 | Vector | RRF |
|---|---|---|---|---|---|
| Q1 · lịch thi | C1 | (1 / 0) | C1 C2 C3 | C3 C1 C2 | C1 C3 C2 |
| Q2 · Khi nào làm bài chính thức? | C1 | (0,8 / 0,6) | ∅ | C1 C3 C2 | C1 C3 C2 |
| Q3 · B2 | C2 | (0,6 / 0,8) | C2 | C1 C2 C3 | C2 C1 C3 |
| Q4 · học phí | ∅ | (0 / 1) | C2 | C2 C1 C3 | C2 C1 C3 |

Q2 không có từ trùng nên RRF giữ thứ tự vector. Với Q3, B2 chỉ có ở C2, IDF ≈ 0,9808. Cosine của C1 là 0,8 × 0,6 + 0,6 × 0,8 = 0,96, vượt C2 đạt 0,8. Khi gộp, C2 có hai đóng góp còn C1 chỉ có 1/61. Với Q4, C2 nói về phòng học và thiếu số tiền. Cần từ chối trả lời dù hai nhánh đồng ý.

| Cách | Recall@1 | Recall@2 | MRR |
|---|---|---|---|
| BM25 | 2/3 | 2/3 | (1 + 0 + 1)/3 = 2/3 |
| Vector | 1/3 | 3/3 | (1/2 + 1 + 1/2)/3 = 2/3 |
| RRF | 3/3 | 3/3 | (1 + 1 + 1)/3 = 1 |

Chỉ tính Q1–Q3 vì Q4 có mẫu số bằng 0. Ba câu có đáp án dùng vector tự đặt nên kết quả chỉ minh họa cách tính. Chưa thể suy ra RRF sẽ tốt nhất trên kho tài liệu thực.

## Bảo vệ cuối sprint

**Hải Đăng (reviewer B) chấm toàn bộ 100 điểm** theo [quy trình bảo vệ](00-mau.md#bảo-vệ-cuối-sprint). Nguyên (reviewer A) duyệt phần A và để lại nhận xét trên PR để Hải Đăng đối chiếu.

### Kịch bản 15 phút

| Thời gian | Nội dung | Minh chứng cần chỉ ra |
|---|---|---|
| 0–5 phút | 1 phút mục tiêu, 2 phút luồng PDF, 2 phút đánh đổi phương án | Sơ đồ, khóa chống trùng và bảng cách chia |
| 5–10 phút | 1 phút tách C1–C3, 2 phút tính Q1, 1 phút Q4, 1 phút ẩn S7 | Tính IDF, cosine và RRF rồi chỉ ra lúc phải dừng |
| 10–15 phút | Phản biện, ghi câu hỏi thực tế và điểm cần bổ sung | Mở lại dòng gốc, chỉ ra giới hạn của dữ liệu giả định |

### Ba câu hỏi chuẩn bị

1. **Kích thước đoạn ảnh hưởng thế nào đến câu trả lời?** Với cửa sổ 6 từ, ngày 09/05 mất cụm “thi thử” đi kèm. Giữ trọn mục giúp tránh gán nhầm ngày. Đoạn quá dài có thể gộp cả hai kỳ thi. Cần so tỷ lệ phủ trọn bằng chứng và Recall@K khi đổi kích thước.
2. **Khi nào vector bỏ sót kết quả mà BM25 tìm được?** Với Q3 và top 1, C1 có cosine 0,96 nhưng thiếu B2. BM25 tìm đúng C2 nhờ mã hiếm. Tăng K lên 2 cũng lấy lại C2 ở nhánh vector, đổi lại Chat phải xem thêm ứng viên.
3. **Làm sao ngăn nguồn đã xóa xuất hiện lại?** Core loại S7 trước khi ký phạm vi, AI áp lọc cho cả hai nhánh. Tập rỗng thì dừng. Core kiểm lại trước khi trả lời. Job đến muộn không được xóa archived_at.

### Biên bản phản biện

Chưa bảo vệ. Người chấm dự kiến là Hải Đăng. [SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315) và [SCRUM-316](https://bro73.atlassian.net/browse/SCRUM-316) dùng chung biên bản. Ngày và mã commit trình bày sẽ ghi tại buổi bảo vệ.

| Câu hỏi thực tế | Tóm tắt câu trả lời | Nhận xét của reviewer | Việc cần bổ sung và hạn |
|---|---|---|---|
| Chờ buổi bảo vệ | — | — | — |

### Kết quả bảo vệ

Chưa có nhận xét PR phần A, điểm hoặc kết luận. Sau buổi bảo vệ, Hải Đăng ghi [phiếu chấm](00-mau.md#phiếu-chấm) tại đây, kèm minh chứng và kết luận về khả năng giải thích nguyên lý. Từ 80/100 và giải thích được nguyên lý cốt lõi mới đạt. Nếu từ 80 nhưng chưa giải thích được thì cần giải trình lại. Từ 65 đến 79 cần bổ sung và giải trình lại. Dưới 65 cần nghiên cứu lại.

[Checklist minh chứng Jira](00-mau.md#checklist-evidence-trên-jira) dùng khi chuyển sang bước review và sau buổi bảo vệ.
