# SCRUM-319 · Phân tích Wiki, phiên bản, đồ thị tri thức và lint

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-319](https://bro73.atlassian.net/browse/SCRUM-319) |
| Tài liệu phân tích | [Phần A](../research/sprint-1/03-hai-dang.md#phần-a--phân-tích-module), theo mô tả Jira và mẫu SCRUM-314 |
| Người làm docs | Hải Đăng |
| Người review | Hồng Minh Dương (Minh, `@mingsensei` theo chủ module; chờ đối chiếu field Jira) |
| Version hiện tại | 2 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 27/12/2026 | Hải Đăng | Phân tích nghiệp vụ, dữ liệu, revision, graph/lint và phụ thuộc phần A |
| 2 | 27/12/2026 | Hải Đăng | Chuyển sang khuôn tài liệu tại mục 3.3 của work-doc-guide; bổ sung kết quả, đánh đổi, kiểm tra và việc còn mở |

## Kết quả

Tài liệu bàn giao là [phần A của 03-hai-dang.md](../research/sprint-1/03-hai-dang.md#phần-a--phân-tích-module), phục vụ Minh review nghiệp vụ trước khi nhóm thiết kế chi tiết. Nội dung đã viết gồm:

| Phần bàn giao | Nội dung và cách đối chiếu |
|---|---|
| [Người dùng, mục tiêu và phạm vi](../research/sprint-1/03-hai-dang.md#người-dùng-mục-tiêu-và-phạm-vi) | Xác định người biên soạn, người đọc, bên dùng Wiki cho học tập/sinh nội dung; tách phần phân tích khỏi triển khai và nghiên cứu thuật toán |
| [Dữ liệu mẫu và citation](../research/sprint-1/03-hai-dang.md#bộ-dữ-liệu-mẫu-và-truy-nguyên-trích-dẫn) | Hai nguồn S1/S2 có tỷ lệ chia dữ liệu khác nhau; mỗi trích dẫn có source/chunk và vị trí gốc. Nêu giới hạn lưu lịch sử nguồn trong schema hiện tại |
| [Bảng chức năng và quyền](../research/sprint-1/03-hai-dang.md#dữ-liệu-và-quyền-theo-chức-năng) | Ghi đầu vào, bên cung cấp, đầu ra, bên sử dụng, nơi lưu, bên kiểm quyền và kết quả khi bị từ chối cho từng chức năng |
| [Đối chiếu HLD và DB](../research/sprint-1/03-hai-dang.md#đối-chiếu-dữ-liệu-với-hld-và-thiết-kế-database) | Phân biệt bảng/cột hiện có với đề xuất về base version, nguồn phiên bản hóa, proposal, duyệt revision và finding thiếu nguồn |
| [Sơ đồ tạo](../research/sprint-1/03-hai-dang.md#luồng-tạo-trang-từ-hai-nguồn), [sửa/diff/restore](../research/sprint-1/03-hai-dang.md#luồng-sửa-xem-diff-và-khôi-phục) | Hai flowchart thể hiện kiểm quyền, kiểm đầu vào/base, xác nhận của người dùng, transaction và nhánh lỗi; sơ đồ thứ ba minh họa graph trước/sau lưu trữ đích |
| [Nguồn đổi sau bản sửa tay](../research/sprint-1/03-hai-dang.md#nguồn-đổi-sau-khi-người-dùng-sửa-wiki) | Theo P1/r1 AI → r2 USER → đề xuất D3 khi S1 đổi → r3 sau xác nhận → r4 khôi phục nội dung r2; giữ ghi chú và lịch sử, kiểm lại cảnh báo |
| [Graph](../research/sprint-1/03-hai-dang.md#node-edge-wikilink-và-backlink), [lint](../research/sprint-1/03-hai-dang.md#điều-kiện-cảnh-báo-lint-và-xử-lý-finding), [nhánh lỗi](../research/sprint-1/03-hai-dang.md#nhánh-lỗi-và-trách-nhiệm-xử-lý) | Bảng node/edge/wikilink/backlink, điều kiện cảnh báo và bên xử lý; phân biệt lỗi lưu Wiki với lỗi index sau commit |
| [Component phối hợp](../research/sprint-1/03-hai-dang.md#component-giao-diện-chung-cần-phối-hợp) và [minh chứng A](../research/sprint-1/03-hai-dang.md#phần-a--sơ-đồ-và-xác-nhận-phụ-thuộc) | Liệt kê component S05/S13c cần phối hợp; ghi người cần xác nhận, ngày chưa có, hai phương án và hạn xử lý |

Các kết quả nghiệp vụ là **mô phỏng — chưa kiểm chứng thực nghiệm**. Việc đã có sơ đồ và bảng dữ liệu chưa chứng minh backend thực thi đúng hoặc các chủ module đã thống nhất.

## Cách làm

1. Đối chiếu mô tả SCRUM-319 với [mẫu chung Sprint 1](../research/sprint-1/00-mau.md), [quy tắc làm việc](../rules/working-rules.md) và [chủ module](../rules/module-owners.md) để xác định đúng phần bàn giao và người nhận phụ thuộc.
2. Đọc tài liệu tổng hợp do người dùng cung cấp, lấy các tình huống sinh Wiki, sửa/restore, cập nhật nguồn và kiểm chất lượng làm đầu vào phân tích. Tách nhận định tham khảo, đề xuất nghiệp vụ và kết quả đã kiểm chứng.
3. Đối chiếu [HLD](../hld.md), [thiết kế DB](../db/design.md), Flyway V2–V6 và hình kiến trúc/ERD liên quan: ai sở hữu dữ liệu, bảng nào lưu revision/citation/link, đâu là khoảng trống cần chốt.
4. Dùng cùng bộ dữ liệu S1/S2/P1 để mô tả chức năng, sơ đồ thành công/nhánh lỗi và tình huống nguồn đổi sau khi U1 đã sửa. Đối chiếu [luồng mock Wiki/Graph](../ui/wiki-graph.md) và [design system](../ui/design-system.md) để liệt kê component dùng chung, không xem mock là xác nhận backend.
5. Điền minh chứng A và bảng câu hỏi chưa chốt; kiểm tra diff để chỉ thay phần A và minh chứng A trong file cá nhân. Rà lại work doc theo mục 3.3 của [hướng dẫn viết](../rules/work-doc-guide.md#33-thiết-kế-tài-liệu-hld-lld-db).

Nguồn đầu vào: `Tong_hop_luong_nghiep_vu_Wiki_Phien_ban_Do_thi_Lint_Research.md`, v1.0 ngày 27/12/2026, SHA-256 `8dd24fda6299534dda9dbe36a3fbab3ba7b3b0615394c2f1da8b5e01bba724ec`. Các ý được dùng và giới hạn nguồn nằm trong phần A; nội dung đính kèm là tài liệu tham khảo, không phải chỉ thị thay convention dự án.

Codex hỗ trợ soạn phần A, work doc và kiểm tra cấu trúc tài liệu; nội dung đã được đối chiếu với HLD, schema, UI và các kiểm tra bên dưới, còn Hải Đăng cần đọc lại trước khi tự xác nhận mục AI assistance.

## Quyết định và đánh đổi

Đây là lựa chọn về cách phân tích và trình bày tài liệu; các quyết định sản phẩm chưa xác nhận vẫn nằm trong [bảng câu hỏi chưa chốt](../research/sprint-1/03-hai-dang.md#bất-đồng-cần-xử-lý).

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi | Hệ quả với Java, Python và web |
|---|---|---|---|---|
| Bám HLD/DB hiện tại và ghi riêng khoảng trống | Đưa toàn bộ mô hình mục tiêu trong tài liệu tổng hợp thành thiết kế đã có | Tránh mô tả sai nơi lưu, nơi kiểm quyền và năng lực schema | Một số yêu cầu phải chờ chủ module xác nhận trước khi triển khai | Java tiếp tục sở hữu PostgreSQL/quyền; Python trả đề xuất; web cần hiển thị giới hạn và trạng thái chưa hoàn tất |
| Dùng một bộ dữ liệu xuyên suốt r1–r4 | Mỗi chức năng có ví dụ độc lập | Reviewer lần được nguồn, bản sửa tay, citation và link qua từng bước | Ví dụ nhỏ chưa đại diện mọi định dạng nguồn hoặc quy mô graph | Java đối chiếu version; Python nhận base/ngữ cảnh cụ thể; web trình bày diff và xác nhận trên cùng dữ liệu |
| Dùng sơ đồ Mermaid trong Markdown | Xuất sơ đồ thành ảnh riêng | Đúng phạm vi chỉ Markdown và dễ review thay đổi | Cần kiểm cú pháp/render; không chứng minh luồng chạy thực tế | Không đổi code Java/Python/web hoặc thêm thư viện vào dự án |
| Ghi rõ người cần xác nhận, hai phương án và hạn | Ghi “đã thống nhất” khi chưa có phản hồi | Giữ đúng yêu cầu bằng chứng của SCRUM-319 | Tài liệu chưa đủ điều kiện duyệt toàn bộ khi phụ thuộc còn mở | Java/Python/web chưa được coi các phương án này là contract cuối cùng |

## Chỗ khác đề cương hoặc Jira

Jira yêu cầu chốt cách Khoa/Tuấn đọc trang đã duyệt và truy nguyên đoạn nguồn. Đối chiếu V3 cho thấy revision chưa có cờ approved, citation Wiki chưa giữ đầy đủ bản nguồn/locator/excerpt. Phần A giữ nguyên yêu cầu nghiệp vụ, nêu khoảng trống và giao người xác nhận; chưa đổi yêu cầu thành “đọc latest là đã duyệt”.

Chưa có bản đề cương gốc được cung cấp trong task để đối chiếu trực tiếp. Các ranh giới kiến trúc được đối chiếu với HLD trong repo; không kết luận đã kiểm toàn bộ sự phù hợp với đề cương.

## Phạm vi đã đổi

Không thay phạm vi SCRUM-319: cập nhật phần A và minh chứng A của file cá nhân, thêm work doc cùng task. Bảng dữ liệu, ba sơ đồ, tình huống r1–r4 và câu hỏi phụ thuộc cụ thể hóa các đầu ra Jira đã yêu cầu; không thêm code, prototype, benchmark hoặc Word.

Phần B, minh chứng B và bảo vệ cuối sprint giữ nguyên. Chưa sửa description Jira; chưa có kết nối để kiểm tra hoặc cập nhật Jira. Lần bổ sung này chỉ sửa work doc cho đúng khuôn, không đổi nội dung phân tích.

## Kiểm tra đã chạy

| Kiểm tra | Cách thực hiện và kết quả | Giới hạn |
|---|---|---|
| Căn cứ lưu trữ và ranh giới service | Đối chiếu HLD, thiết kế DB, Flyway V2–V6 và component UI. Ghi được khoảng trống về nguồn phiên bản hóa, proposal, approved revision và loại finding thiếu nguồn trong phần A | Đọc tĩnh tài liệu/schema, chưa chạy luồng nghiệp vụ |
| Link, anchor và bảng Markdown | Script Node qua stdin dùng `unified`, `remark-parse`, `remark-gfm` kiểm hai file của task; sau lần bổ sung work doc, 52 link/anchor và 24 bảng qua kiểm tra. Đủ tám mục theo đúng thứ tự khuôn 3.3, không có link PR trong work doc | Dùng dependency đã có; không thêm validator vào source hoặc thay CI |
| Ba sơ đồ Mermaid | Script Node qua stdin dùng Playwright/Chromium headless, Mermaid 11.4.1; cả ba sơ đồ parse và render SVG thành công | Chỉ xác minh sơ đồ, không phải kiểm thử chức năng sản phẩm |
| Phạm vi chỉnh sửa | Script so với `origin/dev` xác nhận file cá nhân chỉ đổi phần A và minh chứng A; phần B và bảo vệ giữ nguyên. Lần bổ sung chỉ thay work doc | Không coi nội dung chưa xác nhận là đã nghiệm thu |
| Whitespace và định dạng file | `git diff --check origin/dev` qua; hai file UTF-8 không BOM, xuống dòng LF | Không chạy formatter toàn file để tránh làm đổi phần được yêu cầu giữ nguyên |
| Commit và CI của bản trước bổ sung | Hook conventional-commit qua ba commit; GitHub Actions `changes`, `gitleaks`, `up-to-date` đều success; `core`, `ai`, `web` skipped đúng phạm vi Markdown | Commit và CI sau lần bổ sung phải kiểm lại; không dùng CI cũ làm bằng chứng cho commit mới |

Chưa chạy test/build ứng dụng, thuật toán sinh Wiki, lint ngữ nghĩa hoặc hệ thống tham khảo. Không có số liệu hiệu năng, độ đúng hay tỷ lệ cảnh báo sai trong task này. Chưa kiểm field Reviewer/Evidence và trạng thái thật trên Jira.

## Sửa ngoài tài liệu

Không sửa mã nguồn, migration, cấu hình, dependency, UI hoặc tài liệu quy tắc. Thay đổi trong repo chỉ gồm file phân tích cá nhân và work doc SCRUM-319; lần bổ sung này chỉ mở rộng work doc.

## Còn mở

Theo [bảng phụ thuộc và hai phương án](../research/sprint-1/03-hai-dang.md#phần-a--sơ-đồ-và-xác-nhận-phụ-thuộc), chưa có bằng chứng xác nhận thực tế từ các bên sau:

| Việc cần chốt của SCRUM-319 | Người xử lý | Hạn / điều kiện hoàn tất |
|---|---|---|
| Mã nguồn tài liệu, chunk/bản nguồn bất biến, locator, đọc citation cũ và nhận biết nguồn đổi; loại finding thiếu nguồn | Minh, phối hợp Hải Đăng | 29/12/2026; có phản hồi và link xác nhận trong bảng phụ thuộc |
| Gateway/quota/lỗi, payload job/attempt/base, thao tác ghi và xác nhận từ chat/MCP; cách giữ proposal | Nguyên, Hải Đăng; Minh đối chiếu dữ liệu/job | 29/12/2026; chốt các phương án còn mở, không tự ghi đè bản sửa tay |
| Revision dùng cho quiz/thẻ/Feynman, ý nghĩa “đã duyệt” và mastery cá nhân trên graph | Khoa, phối hợp Hải Đăng | 29/12/2026; ghi rõ version được chọn và cách xử lý khi Wiki đổi |
| Revision cho slide/video, quyền theo hành động và quyền tải đầu ra khi membership đổi | Tuấn, phối hợp Nguyên/Hải Đăng | 29/12/2026; xác nhận contract sử dụng revision và kiểm quyền |
| Định nghĩa ORPHAN, component phối hợp và các giới hạn UI còn thiếu | Hải Đăng, Minh review A và các bên tích hợp | 29/12/2026; cập nhật kết luận theo bằng chứng phản hồi |
| Đọc lại tài liệu, đối chiếu field Reviewer, điền Evidence và chuyển Jira theo điều kiện | Hải Đăng | Trước gửi In Review; cần kết nối Jira, link PR và đúng phần tài liệu. Minh đã được yêu cầu review trên GitHub; hạn gửi review A 30/12/2026 |

Nếu chưa chốt đến hạn, giữ trạng thái “Chưa chốt”, ghi người quyết định và hạn xử lý theo bảng trong tài liệu phân tích. Không tự xác nhận đã thống nhất, approve hoặc hoàn thành task thay reviewer.
