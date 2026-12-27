# SCRUM-320 · Nghiên cứu sinh Wiki, cập nhật đồ thị và kiểm tra chất lượng

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-320](https://bro73.atlassian.net/browse/SCRUM-320) |
| Tài liệu nghiên cứu | [Phần B](../research/sprint-1/03-hai-dang.md#phần-b--nghiên-cứu-và-đề-xuất), theo Jira và mẫu SCRUM-314 |
| Người làm docs | Hải Đăng |
| Người review | Từ Phúc Nguyên (`@donan2k5` theo chủ module; chưa đối chiếu field Jira) |
| Version hiện tại | 1 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 27/12/2026 | Hải Đăng | So sánh giải pháp sinh Wiki, entity/relation/graph và lint; lập căn cứ và kế hoạch đánh giá |

## Câu hỏi

Với cùng hai nguồn và một trang đã được người dùng sửa, chọn cách sinh/cập nhật Wiki, trích xuất/ghép thực thể, lưu/hiển thị quan hệ và kiểm tra chất lượng nào phù hợp kiến trúc KnowPath AI; dùng dữ liệu và chỉ số nào để kiểm chứng lựa chọn sau này?

Đầu ra là phần B và minh chứng B trong file nghiên cứu cá nhân; giữ nguyên phần A, minh chứng A và nội dung bảo vệ. Phần A chưa merge nên nghiên cứu tham chiếu bản A tại commit cố định và giữ trạng thái đề xuất chờ đối chiếu, không tự xác nhận các phụ thuộc.

## Phương án đã thử

“Đã thử” trong task này là đối chiếu tài liệu và suy diễn trên dữ liệu mô phỏng; chưa chạy model, benchmark hay hệ thống tham khảo. Dùng khuôn 3.5 của [work-doc-guide](../rules/work-doc-guide.md) vì đây là task nghiên cứu giải pháp, không phải phần A phân tích nghiệp vụ.

| Nhóm nghiên cứu | Phương án được đối chiếu | Cách xem xét và căn cứ |
|---|---|---|
| Sinh/cập nhật trang | Sinh lại toàn trang hoặc cập nhật phần bị ảnh hưởng | Cùng nguồn S1/S2 và base có ghi chú U1; xem phạm vi diff, citation, giữ sửa tay và fallback khi đổi cấu trúc |
| Nhận diện và ghép entity | Rule/từ điển/alias hoặc model đề xuất span và cặp tương đương | Đọc tài liệu rule/model, NER nhãn mở và matching cặp; phân biệt mention/entity, span đúng và gộp nhầm |
| Lưu/cập nhật quan hệ | PostgreSQL hoặc kho graph; reconcile toàn trang hoặc cập nhật theo vùng | Đối chiếu HLD/V3, tài liệu recursive query/graph path; xét tính nhất quán với revision và đích archived |
| Hiển thị | Canvas/layout hiện có hoặc engine chuyên dụng | Đối chiếu UI dự án và tài liệu layout; xét nhãn, hướng cạnh, focus/bàn phím và phương án local view |
| Chất lượng | Rule xác định hoặc LLM nhận xét ngữ nghĩa | Xét link/degree/citation và claim support/mâu thuẫn; định nghĩa đơn vị đo, FDR/FPR và phần chưa kiểm |

Nguồn kỹ thuật và giới hạn của từng nhận định nằm trong [bảng nguồn phần B](../research/sprint-1/03-hai-dang.md#nguồn-và-câu-hỏi-mở). Không lấy mô tả hoặc số đo của tài liệu tham khảo làm kết quả chạy KnowPath. File tổng hợp của người dùng là dữ liệu nghiên cứu, không thay quy tắc repo.

## Kết luận và số liệu

[Bảng D1–D8](../research/sprint-1/03-hai-dang.md#bảng-quyết-định-nghiên-cứu) so hai phương án theo cùng tiêu chí, có lựa chọn đề xuất, giới hạn và fallback. [Kế hoạch đánh giá](../research/sprint-1/03-hai-dang.md#dữ-liệu-và-kế-hoạch-đánh-giá-sau-này) tách entity/link/citation quality, lint FDR/FPR, giữ sửa tay và độ trễ graph/index. Chưa có số đo hiệu năng hoặc chất lượng model; kết luận chỉ dựa trên phân tích kiến trúc và tình huống nhỏ.

[Minh chứng B](../research/sprint-1/03-hai-dang.md#phần-b--mô-phỏng-thủ-công) có hai nguồn mâu thuẫn, trang Wiki với C-DEF/C-A/C-B, danh sách thực thể/quan hệ, ba sơ đồ và bảng bước r1–r4. Khi S1 đổi, ghi chú U1 được giữ; khi P3 archived, graph hoạt động giảm từ 3 node/2 cạnh thành 2 node/1 cạnh; restore r2 thành r4 không tự phục hồi nguồn/P3.

Các phép tính là dữ liệu dựng sẵn: fixture link có precision=2/3, recall=1, F1=0,8 dù cả ba đích tồn tại; fixture sáu cặp CONTRADICTION có TP=1, FP=1, FN=1, TN=3 nên FDR=50%, FPR=25%. Đây là minh họa cách tính, không phải số đo mô hình hoặc nhãn đã được reviewer xác nhận. Không có số liệu token, latency, chi phí hay chất lượng sản phẩm trong task này.

| Lựa chọn đề xuất | Lý do và đánh đổi |
|---|---|
| Cập nhật từng phần và review theo base; sinh toàn trang là fallback | Thu hẹp vùng có thể đụng sửa tay, nhưng cần nhận diện vùng và phát hiện thay đổi liên quan |
| Rule/alias cho phần đã biết, model đề xuất phần chưa biết | Tăng khả năng giải thích, chấp nhận còn mention chưa ghép; chưa có căn cứ chọn checkpoint/ngưỡng tự động |
| Giữ PostgreSQL cho Page Graph, parse lại link toàn trang khi lưu revision | Khớp HLD và transaction hiện có; chưa chứng minh nhanh hơn graph database khi truy vấn sâu |
| Tái dùng UI và tách lint xác định khỏi lint ngữ nghĩa | Không đổi engine hoặc nhận xét semantic khi chưa có phép đo; phải hiển thị lỗi/phần chưa kiểm và cần review |

Các kiểm tra tài liệu đã thực hiện, tách khỏi chất lượng nghiệp vụ chưa đo:

| Kiểm tra | Cách thực hiện / kết quả | Giới hạn |
|---|---|---|
| Căn cứ nghiên cứu | Đọc tài liệu chính thức/bài báo của từng nhóm phương án, đối chiếu HLD/DB/Flyway và luồng UI; gắn link với nhận định trong research doc | Không tái hiện benchmark của nguồn hoặc chứng minh chọn model cuối cùng |
| Markdown và phạm vi sửa | Script Node qua stdin dùng `unified`, `remark-parse`, `remark-gfm` kiểm đường dẫn, anchor và độ rộng bảng; xác nhận tám quyết định D1–D8, đúng bốn mục của khuôn work doc 3.5, không có link PR trong work doc | Script kiểm cấu trúc, không thay review nội dung |
| Nội dung cần giữ | Script đối chiếu `origin/dev` xác nhận chỉ phần B và minh chứng B trong file cá nhân thay đổi; phần A, minh chứng A và bảo vệ giữ nguyên, gồm ba câu hỏi gợi ý | Phần A hoàn chỉnh còn ở nhánh riêng; chưa coi A đã được duyệt |
| Sơ đồ | Playwright/Chromium headless với Mermaid 11.4.1 parse và render SVG thành công cả ba sơ đồ | Không chạy flow backend hoặc graph engine sản phẩm |
| Phép tính minh họa | Script Python đọc sáu dòng K1–K6, kiểm loại TP/FP/FN/TN; tính bằng phân số và xác nhận FDR=1/2, FPR=1/4, link precision=2/3, F1=4/5 | Chỉ kiểm số học trên fixture giả định, không phải test độ đúng LLM |
| Whitespace/encoding | `git diff --check origin/dev` qua; hai file UTF-8 không BOM và LF | Không chạy formatter toàn file để tránh sửa phần giữ nguyên |
| Khả năng ghép A/B | `git merge-tree --write-tree --messages HEAD origin/dangnh/docs-wiki-revisions-graph-lint` ở bản mô phỏng B đã hoàn thiện auto-merge được | Chỉ dựng tree kiểm tra, không merge nhánh hoặc PR thật; cần kiểm lại nếu A/B đổi |

Chưa chạy test/build ứng dụng hoặc pilot. CI của commit gửi review sẽ được kiểm trên GitHub và ghi kết quả vào Verification của PR, không giả định trước. Không có kết nối Jira để kiểm field Reviewer, ghi Evidence hoặc chuyển trạng thái.

Codex hỗ trợ soạn nghiên cứu, đối chiếu nguồn và kiểm cấu trúc tài liệu; căn cứ được so với HLD/schema/UI và nguồn chính thức, Hải Đăng cần đọc lại trước khi tự xác nhận khai báo AI assistance.

## Đề xuất

Nguyên review lựa chọn D1–D8 trước 30/12/2026; chỉ chốt sau đối chiếu phần A và phản hồi chủ module. Dữ liệu, phương án và câu hỏi chi tiết nằm trong research doc để work doc không trở thành nơi giữ quyết định duy nhất.

| Việc còn mở của SCRUM-320 | Người xử lý | Hạn / điều kiện |
|---|---|---|
| Đối chiếu nghiên cứu với phần A sau review, đặc biệt source identity/proposal/quyền/revision | Hải Đăng cùng Minh, Nguyên, Khoa, Tuấn | Đối chiếu 29/12/2026; cập nhật B nếu A đổi, chưa coi phụ thuộc đã được chấp nhận |
| Chấp nhận hoặc điều chỉnh lựa chọn/fallback và kế hoạch pilot | Nguyên review B, Minh đối chiếu dữ liệu | Gửi review 30/12/2026; chưa có quyết định thay reviewer |
| Chốt gold, cỡ mẫu/ngân sách, model/rule version và ngưỡng đánh giá | Nguyên, Minh, Hải Đăng | Trước pilot; chưa ghi mục tiêu thành số đo đạt được |
| Trình bày, mô phỏng, phản biện và ghi biên bản/điểm | Hải Đăng trình bày; Nguyên chấm | Cuối sprint theo lịch nhóm; chưa diễn ra, không tự điền điểm hoặc kết luận |
| Kiểm Reviewer, cập nhật Evidence/trạng thái Jira | Hải Đăng | Cần kết nối Jira; chỉ chuyển In Review khi đủ điều kiện, cập nhật Evidence sau bảo vệ |
