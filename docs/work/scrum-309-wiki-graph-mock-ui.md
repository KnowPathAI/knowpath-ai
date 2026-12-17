# SCRUM-309: Mock UI Wiki editor, Knowledge Graph và báo cáo lint

| Thông tin        | Nội dung                                                          |
| ---------------- | ----------------------------------------------------------------- |
| Task             | [KPA S13c: mock UI](https://bro73.atlassian.net/browse/SCRUM-309) |
| PR               | https://github.com/KnowPathAI/knowpath-ai/pull/32                 |
| Người làm docs   | Hải Đăng                                                          |
| Người review     | Từ Phúc Nguyên                                                    |
| Version hiện tại | 2                                                                 |

| Version | Ngày       | Người làm docs | Thay đổi                                                                     |
| ------- | ---------- | -------------- | ---------------------------------------------------------------------------- |
| 1       | 2026-12-17 | Hải Đăng       | Mock Wiki editor, revision, graph, lint; ghi quyết định và kiểm tra của task |
| 2       | 2026-12-17 | Hải Đăng       | Mở rộng vùng đọc Wiki, căn cùng header và kiểm tra lại theo góp ý UI         |

## 1. Task làm gì

Mock bốn màn hình chính của Wiki và Graph để learner thử luồng mở trang, sửa Markdown, xem revision, khám phá liên kết và review báo cáo lint. Đối chiếu F18–F25 trong `KnowPathAI_PhanCong_Module.docx`, dùng app shell và component S05 đã có trên `dev`.

## 2. Kết quả

| Phần        | Kết quả và cách kiểm tra                                                                                                                                                               |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wiki reader | Giữ WikiTree, MarkdownReader và panel responsive; liên kết sang editor, history, lint và graph bằng ID trang trên URL                                                                  |
| Editor      | `/wiki/edit?page=overfitting`: Markdown/preview công thức, gợi ý `[[` bằng chuột/bàn phím, backlinks; lưu tạo revision; cảnh báo bản nháp khi rời trang; lỗi lưu giữ nội dung để retry |
| Revision    | `/wiki/revisions?page=overfitting`: tác giả Learner/AI/External agent, diff theo khối, khôi phục có xác nhận và giữ lịch sử                                                            |
| Graph       | `/graph`: màu nhóm, kích thước theo liên kết đang hiện, lọc, global/local, chọn focus, panel chi tiết, zoom/pan và click nút mở trang                                                  |
| Lint        | `/wiki/lint`: bốn loại finding, tìm kiếm/lọc, mức độ, bằng chứng, nguồn đối chiếu và đường dẫn sang editor; mô phỏng Run lint                                                          |
| Trạng thái  | Mỗi route có `state=loading/empty/error`; shared ContentState ghép component S05, ví dụ tại `/design/feedback`                                                                         |
| Tài liệu    | [Luồng, trạng thái, giới hạn và ảnh chụp](../ui/wiki-graph.md); API ContentState bổ sung trong [design system](../ui/design-system.md#6-hành-vi-và-truy-cập)                           |

Nhánh `dangnh/feat-wiki-graph-mock` tạo từ `dev`; commit tách theo dependency, mock data, trạng thái chung, reader, editor, revision, lint, graph, sửa lỗi bố cục và kiểm thử. Không thay token, component `ui/`, router gốc hay feature của người khác. AI hỗ trợ: Codex viết UI, test và tài liệu, áp dụng UI/UX Pro Max và Impeccable cho phần riêng; kết quả được kiểm tra bằng convention, test tự động và ảnh chụp trình duyệt.

## 3. Quyết định và đánh đổi

| Quyết định                                                                                   | Phương án khác                                   | Lý do chọn                                                                                                 | Đánh đổi                                                                       |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Dùng chung mock store trong bộ nhớ cho reader/editor/revision/graph                          | Mỗi màn hình dữ liệu riêng hoặc ghi localStorage | Hai luồng nghiệm thu giữ đúng nội dung vừa sửa, reload khôi phục mẫu để review lại                         | Không lưu bền; mọi workspace trong bản mock dùng cùng fixture                  |
| Dùng react-markdown, GFM và KaTeX, tải renderer khi cần                                      | Parser Markdown tự viết hoặc chỉ in văn bản      | Preview phản ánh Markdown/công thức và không thực thi raw HTML; màn hình khác không phải tải renderer ngay | Thêm dependency và chunk riêng; Mermaid/Chart.js không chạy trong phạm vi mock |
| Dựng canvas trong feature Graph theo mẫu S05, tái dùng layoutGraph và component bộ lọc/panel | Sửa GraphCanvas dùng chung                       | Có local view và click mở trang trực tiếp, giữ mẫu `/design/graph` và props chung của S05                  | Feature quản lý tương tác riêng; đồ thị chỉ dành cho fixture nhỏ               |
| Đặt nút không có cạnh riêng khỏi bố cục lực đẩy                                              | Cho mọi nút vào cùng phép tính                   | Tránh nút mồ côi làm cụm có liên kết bị co và chồng nhãn                                                   | Vị trí nút thay đổi khi bộ lọc làm thay đổi cạnh                               |
| Diff theo phần đầu/cuối chung, đánh dấu khối giữa                                            | Thêm thư viện diff theo dòng/từ                  | Đủ so sánh và rollback cho màn mock, xử lý tuyến tính với giới hạn 30.000 ký tự                            | Dòng giống nhau bên trong khối có thể vẫn được đánh dấu thay đổi               |
| Lint là fixture có bằng chứng và gợi ý, Run lint mô phỏng tải                                | Tự suy diễn kết quả phân tích từ Markdown        | Review được UI cho mâu thuẫn/lỗi thời/mồ côi/thiếu trang mà không tạo cảm giác đã có AI lint thật          | Sửa trang không tự giải quyết finding; giới hạn được ghi trong tài liệu luồng  |
| Trang đọc Wiki dùng hết chiều rộng vùng làm việc, căn cùng header                            | Giữ cột 720px căn giữa                           | Giảm khoảng trống hai bên trên desktop rộng theo yêu cầu review                                            | Dòng văn bản dài hơn; editor và MarkdownReader dùng chung giữ cách hiển thị cũ |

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

## 5. PR

https://github.com/KnowPathAI/knowpath-ai/pull/32 — vào `dev`, reviewer Từ Phúc Nguyên (`donan2k5`).

## 6. Còn mở

Chờ reviewer duyệt PR; không còn đầu việc triển khai mở trong phạm vi mock của task. Giới hạn của bản mock được ghi tại [wiki-graph.md](../ui/wiki-graph.md#dữ-liệu-và-phạm-vi); không có backend trong task này.
