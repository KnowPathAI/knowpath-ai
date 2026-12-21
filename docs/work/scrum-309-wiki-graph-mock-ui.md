# SCRUM-309: Mock UI Wiki editor, Knowledge Graph và báo cáo lint

| Thông tin        | Nội dung                                                          |
| ---------------- | ----------------------------------------------------------------- |
| Task             | [KPA S13c: mock UI](https://bro73.atlassian.net/browse/SCRUM-309) |
| PR               | https://github.com/KnowPathAI/knowpath-ai/pull/32                 |
| Người làm docs   | Hải Đăng                                                          |
| Người review     | Từ Phúc Nguyên, Dương Hồng Minh                                    |
| Version hiện tại | 7                                                                 |

| Version | Ngày       | Người làm docs | Thay đổi                                                                     |
| ------- | ---------- | -------------- | ---------------------------------------------------------------------------- |
| 1       | 2026-12-17 | Hải Đăng       | Mock Wiki editor, revision, graph, lint; ghi quyết định và kiểm tra của task |
| 2       | 2026-12-17 | Hải Đăng       | Mở rộng vùng đọc Wiki, căn cùng header và kiểm tra lại theo góp ý UI         |
| 3       | 2026-12-19 | Hải Đăng       | Sửa hai review PR #32: giữ nguyên Markdown, hoàn thành wikilink, toolbar, vùng đọc/cuộn, diff và canvas graph; xác nhận dependency |
| 4       | 2026-12-20 | Hải Đăng       | Sửa test caret theo review lại, đồng bộ dev sau #24 và ghi kết quả kiểm tra |
| 5       | 2026-12-20 | Hải Đăng       | Xử lý cảnh báo Fast Refresh, chunk build, môi trường màu Playwright và pool unit test Windows |
| 6       | 2026-12-20 | Hải Đăng       | Khôi phục spec Wiki/Graph theo review tại f2b1ca4, bỏ ignore mã nguồn test và kiểm chứng checkout sạch |
| 7       | 2026-12-21 | Hải Đăng       | Xử lý sáu mục review mới: breadcrumb, menu ⋮, chế độ đọc/sửa, tạo trang/thư mục, wheel zoom và mở Wiki từ node; thêm hồi quy tên dài |

## 1. Task làm gì

Mock bốn màn hình chính của Wiki và Graph để learner thử luồng mở trang, sửa Markdown, xem revision, khám phá liên kết và review báo cáo lint. Đối chiếu F18–F25 trong `KnowPathAI_PhanCong_Module.docx`, dùng app shell và component S05 đã có trên `dev`.

## 2. Kết quả

| Phần        | Kết quả và cách kiểm tra                                                                                                                                                               |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wiki reader | Giữ WikiTree, MarkdownReader và panel responsive; liên kết sang editor, history, lint và graph bằng ID trang trên URL                                                                  |
| Editor      | `/wiki/edit?page=overfitting`: Markdown/preview công thức, gợi ý `[[` bằng chuột/bàn phím, backlinks; lưu tạo revision; cảnh báo bản nháp khi rời trang; lỗi lưu giữ nội dung để retry |
| Revision    | `/wiki/revisions?page=overfitting`: tác giả Learner/AI/External agent, diff theo khối, khôi phục có xác nhận và giữ lịch sử                                                            |
| Graph       | `/graph`: canvas toàn vùng, toolbar gọn, Graph settings chứa focus/lọc, legend nhỏ, zoom quanh con trỏ; chọn node mở Wiki trực tiếp, Page details mở panel riêng                              |
| Lint        | `/wiki/lint`: bốn loại finding, tìm kiếm/lọc, mức độ, bằng chứng, nguồn đối chiếu và đường dẫn sang editor; mô phỏng Run lint                                                          |
| Trạng thái  | Mỗi route có `state=loading/empty/error`; shared ContentState ghép component S05, ví dụ tại `/design/feedback`                                                                         |
| Tài liệu    | [Luồng, trạng thái và giới hạn](../ui/wiki-graph.md); API ContentState bổ sung trong [design system](../ui/design-system.md#6-hành-vi-và-truy-cập)                           |

Nhánh `dangnh/feat-wiki-graph-mock` tạo từ `dev`; commit tách theo dependency, mock data, trạng thái chung, reader, editor, revision, lint, graph, sửa lỗi bố cục và kiểm thử. Không thay token, component `ui/`, router gốc hay feature của người khác. AI hỗ trợ: Codex viết UI, test và tài liệu, áp dụng UI/UX Pro Max và Impeccable cho phần riêng; kết quả được kiểm tra bằng convention, test tự động và ảnh chụp trình duyệt.

Đối chiếu hai review yêu cầu sửa tại `c4e90c1`:

| Góp ý | Xử lý |
| --- | --- |
| Nguyên — 5 nút reader nặng, chưa nhóm | Graph/Lint và History/Links thành hai nhóm icon có tooltip/aria-label; Edit page giữ nổi bật |
| Nguyên — phân cấp và lề đọc | Tiêu đề lớn, metadata/tóm tắt riêng, nội dung tối đa 75ch và lề responsive |
| Nguyên — Links chưa giống hàng bấm | Dùng Link thật, vùng bấm cả hàng, nền hover, con trỏ và focus ring |
| Nguyên — 4 nút editor | Icon Read page, History, Links và Save changes, tooltip và aria-label; giữ vùng Markdown/preview |
| Nguyên — nền diff cắt khi cuộn | Pre rộng theo nội dung, tối thiểu bằng vùng chứa; test cuộn đến cuối dòng dài |
| Nguyên — Graph quá nhiều thông tin và canvas thấp | Bỏ mô tả/thanh lọc nhiều hàng; toolbar gọn, focus/lọc trong popover, legend nhỏ, canvas chiếm phần chiều cao còn lại |
| Nguyên — bố cục Graph, panel phải | Không thêm cột trái; node mở chi tiết ở panel phải, zoom nổi; Read wiki page để tiếp tục đọc |
| Nguyên — mục đích lint, mũi tên cuộn dọc | Mô tả luồng kiểm tra → bằng chứng → sửa trang, phân biệt Graph; tablist chỉ cuộn ngang |
| Nguyên — link cột Page | Vùng bấm có padding, hover và focus ring |
| Nguyên — cuộn không dính sidebar | Route giới hạn chiều cao; reader/editor/revision/lint có vùng cuộn riêng, canvas và panel nằm trong vùng làm việc |
| Nguyên — thư viện mới | Xác nhận giữ cả 5 thư viện trong phiên sửa review; lý do, phương án khác và đánh đổi ở mục 3 |
| Minh — mất thụt dòng khi Save | Schema chỉ kiểm tra, không trim dữ liệu; test giữ nguyên chuỗi qua reader/revision/editor |
| Minh — completion trùng đuôi tên | Thay cả wikilink đóng cùng dòng; test giữa từ, chưa đóng, link kế tiếp và xuống dòng |
| Minh — thiếu commit dev | Merge `origin/dev` vào chính nhánh PR, không rebase/force-push |

## 3. Quyết định và đánh đổi

| Quyết định                                                                                   | Phương án khác                                   | Lý do chọn                                                                                                 | Đánh đổi                                                                       |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Dùng chung mock store trong bộ nhớ cho reader/editor/revision/graph                          | Mỗi màn hình dữ liệu riêng hoặc ghi localStorage | Hai luồng nghiệm thu giữ đúng nội dung vừa sửa, reload khôi phục mẫu để review lại                         | Không lưu bền; mọi workspace trong bản mock dùng cùng fixture                  |
| Dùng react-markdown, GFM và KaTeX, tải renderer khi cần                                      | Parser Markdown tự viết hoặc chỉ in văn bản      | Preview phản ánh Markdown/công thức và không thực thi raw HTML; màn hình khác không phải tải renderer ngay | Thêm dependency và chunk riêng; Mermaid/Chart.js không chạy trong phạm vi mock |
| Dựng canvas trong feature Graph theo mẫu S05, tái dùng layoutGraph và component bộ lọc/panel | Sửa GraphCanvas dùng chung                       | Có local view và click mở trang trực tiếp, giữ mẫu `/design/graph` và props chung của S05                  | Feature quản lý tương tác riêng; đồ thị chỉ dành cho fixture nhỏ               |
| Đặt nút không có cạnh riêng khỏi bố cục lực đẩy                                              | Cho mọi nút vào cùng phép tính                   | Tránh nút mồ côi làm cụm có liên kết bị co và chồng nhãn                                                   | Vị trí nút thay đổi khi bộ lọc làm thay đổi cạnh                               |
| Diff theo phần đầu/cuối chung, đánh dấu khối giữa                                            | Thêm thư viện diff theo dòng/từ                  | Đủ so sánh và rollback cho màn mock, xử lý tuyến tính với giới hạn 30.000 ký tự                            | Dòng giống nhau bên trong khối có thể vẫn được đánh dấu thay đổi               |
| Lint là fixture có bằng chứng và gợi ý, Run lint mô phỏng tải                                | Tự suy diễn kết quả phân tích từ Markdown        | Review được UI cho mâu thuẫn/lỗi thời/mồ côi/thiếu trang mà không tạo cảm giác đã có AI lint thật          | Sửa trang không tự giải quyết finding; giới hạn được ghi trong tài liệu luồng  |
| Trang đọc Wiki giới hạn 75ch, lề rộng; tiêu đề, metadata và nội dung phân cấp riêng             | Kéo nội dung hết chiều rộng vùng làm việc        | Giữ dòng dễ đọc ở màn rộng, tăng khoảng thở và phân cấp theo review                                         | Có khoảng trống hai bên ở desktop rộng; không đổi MarkdownReader dùng chung |
| Graph settings gom focus và bộ lọc; chọn node mở panel phải, zoom nổi và legend nhỏ              | Thanh điều khiển nhiều hàng phía trên, panel luôn mở | Ưu tiên canvas và chiều cao, không thêm cột trái                                                         | Mở popover để đổi focus/lọc; tablet dùng dialog chi tiết của S05 |

Xác nhận dependency ngày 19/12/2026: người dùng giao xử lý PR #32 đã đồng ý trong phiên làm việc với câu trả lời “Đồng ý giữ cả 5 thư viện”. Đây là xác nhận bổ sung khi sửa review, không phải bằng chứng đã xin phép trước PR. `react-markdown` dựng cây Markdown thành React, `remark-gfm` hỗ trợ bảng/danh sách, `remark-math` phân tích công thức, `rehype-katex` nối renderer và `katex` cung cấp công thức/CSS. Phương án thay thế: chỉ hiển thị văn bản (không đáp ứng preview Markdown/công thức), tự viết parser (tăng mã và lỗi cú pháp), hoặc chọn renderer khác (vẫn thêm dependency, cần đánh giá lại). Giữ bộ hiện tại để editor/reader hiển thị đồng nhất, không chạy raw HTML; đánh đổi là bundle renderer riêng và việc bảo trì các dependency này.

Hai lỗi nội dung được sửa tại nguồn: bỏ phép biến đổi `.trim()` trong schema, dùng `refine(value.trim().length > 0)` để chỉ kiểm tra; completion tìm cặp `]]` cùng dòng của liên kết hiện tại, thay cả tên phía sau caret nhưng giữ văn bản sau liên kết, không vượt qua dấu ngoặc của link khác. Test hồi quy đi qua lưu → reader → revision → mở lại editor và kiểm tra completion giữa từ/chưa đóng ngoặc. Các góp ý UI và quy ước tương tác sau sửa được ghi tại [wiki-graph.md](../ui/wiki-graph.md).

Các sửa đổi review được commit riêng theo từng mục để tracking: giữ khoảng trắng Markdown, completion wikilink, reader, toolbar editor, revision, graph, lint, test hồi quy và tài liệu. Thư mục ảnh `docs/ui/wiki-graph/` đã được bỏ khỏi source và thêm gitignore; ảnh kiểm tra chỉ sinh cục bộ tại `apps/web/test-results/`, không commit ảnh mới.

## 4. Kiểm tra đã chạy

| Lệnh/kiểm tra                                                | Kết quả                                                                                                                                                                             |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run format:check`                                       | Qua                                                                                                                                                                                 |
| `npm run lint`                                               | Không lỗi; hai cảnh báo Fast Refresh có sẵn ở button và auth-context                                                                                                                |
| `npx tsc -b`, `npm run build`                                | Qua; renderer Markdown được tách chunk; bundle app chung vẫn có cảnh báo lớn hơn 500 kB                                                                                             |
| `npm test`                                                   | 23 file, 68 test qua; kiểm tra link/backlink, tạo/khôi phục revision, gợi ý tại caret, diff và local neighborhood                                                                   |
| `npm test -- src/mocks/wiki.test.ts`                         | 2 test qua sau khi bổ sung kiểm tra bỏ wikilink trong code block                                                                                                                    |
| `npm run test:ui`                                            | 115/115 test qua trên 320, 390, 768, 1024 và 1366px; có sáng/tối. Lượt đầu phát hiện grid/tab lint tràn trên phone; đã sửa track grid và vùng cuộn tab, chạy lại toàn bộ thành công |
| Impeccable detector trên feature Wiki, Graph và ContentState | Không có finding tự động; đã xem ảnh editor, graph và lint ở sáng/tối trên desktop/tablet                                                                                           |
| `git diff --check`                                           | Qua                                                                                                                                                                                 |

Sau điều chỉnh vùng đọc: chạy lại lint, TypeScript và 14 UI test desktop/tablet, đều qua. Kiểm tra trình duyệt ở 1920, 1366, 768 và 390px: nội dung thẳng hàng với header, không tràn ngang, Links mở/đóng được; ở 1920px vùng đọc rộng 1544px và lề phải 24px.

Kiểm tra khi sửa review ngày 19/12/2026 (thay cho số liệu bố cục ở phiên bản trước):

| Lệnh/kiểm tra | Kết quả |
| --- | --- |
| `npm ci` | Cài sạch thành công từ lockfile hiện có; không thêm/nâng phiên bản dependency |
| `npm test`, `npm test -- --pool=vmThreads` | 23 file, 70/70 test qua; pool vmThreads dùng để kiểm tra thêm trên Windows |
| `npm run lint`, `npm run format:check`, `npm run build` | Qua; còn hai cảnh báo Fast Refresh cũ và cảnh báo chunk app hơn 500 kB |
| Regression wikilink trên code `c4e90c1` | Test completion giữa tên thất bại với đúng chuỗi đuôi bị lặp; cùng test qua với bản sửa |
| `npm run test:ui -- --workers=4` | 139/140 ca qua; ca chiều cao canvas 320px phát hiện toolbar/status còn chiếm chỗ. Đã rút gọn nhãn Global/Local và status, giữ aria-label đầy đủ |
| `npm run test:ui -- tests/ui/wiki-graph.spec.ts tests/ui/layout.spec.ts` | Sau sửa cuối: 70/70 ca qua, gồm toàn bộ Wiki/Graph và layout các route ở 320/390/768/1024/1366px, sáng/tối; 70 ca UI ngoài phạm vi này đã qua ở lượt toàn repo |
| Kiểm tra ảnh và kích thước canvas | Xem desktop/tablet ở sáng/tối, reader 1920px, graph 320/390/768/1920px, Links và panel phải; tại 320×740 canvas cao 461/683px vùng nội dung, nhãn không bị thu nhỏ theo toàn đồ thị |
| Impeccable layout detector, `git diff --check` | Qua, không có finding tự động |

### Review lại tại `7b884f8` — xử lý ngày 20/12/2026

- Đã đọc lại toàn bộ ba review và ba inline comment của PR #32. Review mới xác nhận hai lỗi nội dung Markdown đã được sửa; yêu cầu còn lại là test đặt caret và đồng bộ `dev` sau #24.
- `cf4d7ad`: áp dụng đúng suggestion, dùng `setSelectionRange(0, 0)` thay `Control+Home`, giữ năm lần `ArrowRight` và các assertion completion. Không thay logic editor. Ca hồi quy qua cả năm viewport trên Chromium Windows; phiên này không có máy macOS để chạy lại.
- `b6a72cf`: merge `origin/dev` tại `540f3c4` sau PR #24, không conflict; không rebase hay force-push. Không còn commit `origin/dev` nào thiếu trên nhánh.
- Format, lint và build qua; còn hai cảnh báo Fast Refresh cũ và cảnh báo chunk lớn. Unit test qua 23 file, 70/70 test với `npm test -- --pool=vmThreads`; tiến trình pool mặc định bị treo trên Windows và đã được dừng.
- Sau merge, `npx playwright test --workers=2` qua toàn bộ 140/140 ca ở năm viewport, gồm sáng/tối và ca caret đã sửa. Lượt gọi `npm run test:ui -- --workers=4` trước đó thoát mã 1 mà không có chẩn đoán; kết quả toàn bộ ở đây là lượt chạy hai worker. `git diff --check` qua.

### Dọn cảnh báo và lỗi công cụ ngày 20/12/2026

- Button không còn export `buttonVariants` không được sử dụng. AuthProvider chỉ export component; context và `useAuth` chuyển sang `context/use-auth.ts`. Ba test kiểm tra khởi tạo từ token, login/logout và lỗi thiếu provider đều qua.
- Cấu hình Rolldown chia vendor theo `maxSize: 400_000`, giữ `strictExecutionOrder: true` để bảo toàn thứ tự khởi tạo khi tách module. Kiểm tra trình duyệt phát hiện lỗi khởi tạo ở bản chia chunk ban đầu; đã sửa trước khi gửi. Chunk JavaScript lớn nhất ở bản cuối khoảng 259,43 kB, không tăng ngưỡng hay tắt cảnh báo.
- Vitest dùng `vmThreads` trên Windows, giữ `forks` trên nền tảng khác; `npm test` trực tiếp qua 24 file, 73/73 ca mà không cần cờ bổ sung.
- Playwright luôn đặt `FORCE_COLOR=1` cho worker và web server. Bỏ biến `NO_COLOR` thừa kế trong tiến trình cấu hình test để tránh hai chỉ dẫn màu xung đột; không sửa môi trường máy hay tắt cảnh báo Node.
- `npm run format:check`, `npm run lint`, `npm run build` qua và không còn cảnh báo. Kiểm tra console và `pageerror` khi mở 51 route trên Chromium không có thông báo warning/error.
- `npm run test:ui -- --workers=4 --max-failures=1` qua 140/140 ca trên năm viewport, không có cảnh báo màu hay lỗi runtime. Kết quả này thay cho những cảnh báo và lỗi công cụ ghi ở các lượt trước.

### Review lại tại `f2b1ca4` — khôi phục test hồi quy

- Review ngày 20/12 xác nhận caret chạy trên macOS và yêu cầu đưa bộ test tái hiện trở lại PR theo coding-rules mục 2. Theo yêu cầu mới, bỏ dòng `/tests/` đã thêm khi loại test khỏi PR; tiếp tục ignore `test-results/` và `playwright-report/` vì đây là đầu ra sinh tự động.
- `98d655a`: bỏ ignore mã nguồn test. `77645df`: khôi phục nguyên văn `tests/ui/wiki-graph.spec.ts` từ `a1e9afa`, gồm `setSelectionRange(0, 0)` và năm lần ArrowRight; không sửa logic editor.
- Kiểm chứng trong worktree mới `knowpath-ai-pr32-verify` tại `77645df`, không dùng file spec hay `node_modules` cục bộ của nhánh làm việc. `npm ci` cài lại từ lockfile; npm audit báo bốn advisory mức low, không đổi dependency trong lần sửa review này.
- `npx playwright test tests/ui/wiki-graph.spec.ts --list` liệt kê 60 ca trên năm viewport. Format và lint qua không cảnh báo; `npm test` qua 24 file, 73/73 ca. Phiên này chạy Chromium Windows, không xác nhận bằng một lượt chạy macOS mới.
- `npm run test:ui -- --workers=2` trên checkout sạch qua 140/140 ca, gồm toàn bộ 60 ca Wiki/Graph; bước web server chạy `npm run build` thành công, không có cảnh báo build/runtime. `git diff --check` qua. Cập nhật mô tả PR theo kết quả này, bỏ số liệu cũ 70 unit test/139–140 UI test và cảnh báo đã được xử lý.

### Review tại `979bbfa` — xử lý ngày 21/12/2026

Đối chiếu [review mới nhất của Nguyên](https://github.com/KnowPathAI/knowpath-ai/pull/32#pullrequestreview-6434435014) và ảnh đính kèm: các góp ý ngày 18/12 đã được xác nhận sửa đủ; vòng này xử lý sáu mục UX mới. Không thêm hoặc nâng dependency.

| Commit | Thay đổi |
| --- | --- |
| `ef3d8f6` | Breadcrumb thư mục/trang có link, nút quay lại/đi tiếp; bỏ dòng Sample workspace. Thư mục mở danh sách trang qua URL. |
| `ed93e8c` | Gom đúng bốn thao tác Graph, Lint report, History, Links vào menu ⋮ có đường phân cách theo nhóm. |
| `9cb3dfd` | Edit page chỉ còn bút màu chính; sách cạnh bút đánh dấu chế độ đọc, editor đánh dấu chế độ sửa; tooltip và tên truy cập đầy đủ. |
| `4b53ce3` | Tạo trang/thư mục trong store dùng chung, hiển thị ngay trên cây; form chọn thư mục, kiểm tra tên trống/dài/trùng; tạo revision đầu tiên để trang mới dùng được với reader/editor/history. |
| `417a8d7` | Wheel zoom quanh con trỏ, giới hạn 0.6–2.5; listener không passive để chặn cuộn trang; giữ zoom/reset và bàn phím. |
| `a08d009` | Click hoặc Enter/Space trên node mở Wiki trực tiếp; Page details vẫn mở panel riêng cho trang đang focus. |
| `6492be9` | Cập nhật test Links dùng chung để mở qua menu thay vì tìm nút đã bỏ. |
| `a0a7d18` | Sửa breadcrumb chồng chữ và nội dung bị cắt với tên dài ở 320px; thêm test hồi quy. |
| `fee21f9` | Sửa lần bấm đầu chưa thu gọn thư mục tự tạo; thêm kiểm tra đóng/mở ngay trong luồng tạo trang trên năm viewport. |

Quyết định hiện tại thay cho thao tác mở panel bằng node ở vòng trước: node luôn mở Wiki; panel chỉ mở bằng Page details. Thư mục mặc định theo loại trang, thư mục mới có ID riêng và chứa trang concept; tên trang duy nhất trong workspace vì wikilink phân giải theo tên. Tất cả chỉ lưu trong bộ nhớ, reload khôi phục mẫu. Các quy ước lâu dài của UI và hướng dẫn nghiệm thu được cập nhật tại [wiki-graph.md](../ui/wiki-graph.md).

Kiểm tra đã phát hiện và sửa hai lỗi phát sinh: tên dài bị cắt/chồng breadcrumb và toggle thư mục mới. Lượt UI đầu cũng phát hiện test Links cũ cần đổi selector theo menu. Một lượt khác nhận 404 ở hai ca tablet do chạy build riêng đồng thời với preview, đã xác định qua trace và dừng; kết quả nghiệm thu sử dụng lượt toàn bộ sau cùng với đầu ra build cố định.

Kết quả trên mã cuối tại `fee21f9`, Windows/Chromium:

| Kiểm tra | Kết quả |
| --- | --- |
| `npm run format:check`, `npm run lint` | Qua, không cảnh báo |
| `npm test` | 24 file, 75/75 test qua; gồm tạo trang/thư mục, validation và revision ban đầu |
| Build production | `npm run build` qua; web server Playwright cũng build lại thành công sau sửa cuối |
| `npm run test:ui -- --workers=2 --max-failures=1` | 175/175 ca qua trong 2,9 phút trên 320/390/768/1024/1366px; gồm 95 ca Wiki/Graph, các màn dùng chung, sáng/tối và các hồi quy Markdown/caret |
| Kiểm tra ảnh | Reader/menu và graph ở sáng/tối; tên trang/thư mục dài ở 320px; không thấy breadcrumb chồng chữ hoặc nội dung bị cắt sau sửa |
| `git diff --check` | Qua; không đổi dependency hay lockfile |

Lượt này không chạy macOS và không tái cài `npm ci`; kiểm chứng checkout sạch của vòng trước vẫn được ghi riêng ở trên. Jira chưa kết nối Atlassian, nên chưa chuyển được trạng thái SCRUM-309; người phụ trách cần thực hiện In Progress → In Review theo mục 5.4. Không đánh dấu yêu cầu review đã được reviewer chấp nhận.

## 5. PR

https://github.com/KnowPathAI/knowpath-ai/pull/32 — vào `dev`, reviewer Từ Phúc Nguyên (`donan2k5`).

## 6. Còn mở

Chờ reviewer duyệt lại PR. Chưa cập nhật được trạng thái Jira do phiên làm việc chưa kết nối Atlassian: người phụ trách cần chuyển SCRUM-309 về In Progress rồi In Review theo mục 5.4, bảo đảm Evidence và Reviewer trước khi chuyển In Review. Không đánh dấu các review đã được reviewer chấp nhận. Giới hạn của bản mock được ghi tại [wiki-graph.md](../ui/wiki-graph.md#dữ-liệu-và-phạm-vi); không có backend trong task này.
