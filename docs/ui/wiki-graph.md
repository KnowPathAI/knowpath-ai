# Luồng mock Wiki, Knowledge Graph và lint

| Thông tin       | Nội dung                                                             |
| --------------- | -------------------------------------------------------------------- |
| Task            | [SCRUM-309](https://bro73.atlassian.net/browse/SCRUM-309) — KPA S13c |
| Người thực hiện | Hải Đăng                                                             |
| Reviewer        | Từ Phúc Nguyên                                                       |
| Nền tảng UI     | [Design system S05](design-system.md), app shell hiện có             |

## Màn hình và luồng chính

| Màn hình        | Route                              | Tương tác                                                                                                                    |
| --------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Editor          | `/wiki/edit?page=overfitting`      | Markdown bên trái, preview bên phải; công thức, danh sách, bảng, code; gõ `[[` để gợi ý trang; Links mở backlinks            |
| Revision        | `/wiki/revisions?page=overfitting` | Chọn bản của Learner, AI hoặc external agent; so với hiện tại; xác nhận khôi phục thành revision mới                         |
| Knowledge Graph | `/graph?page=overfitting`          | Màu theo nhóm, kích thước theo số liên kết đang hiện; Global/Local view, Focus page, lọc nhóm, zoom, pan, click nút mở trang |
| Báo cáo lint    | `/wiki/lint`                       | Số lượng và lọc theo mâu thuẫn, lỗi thời, mồ côi, thiếu trang; tìm kiếm, Review xem bằng chứng, mở nguồn hoặc editor         |

Trang đọc có sẵn `/wiki` được nối với bốn màn hình trên, giữ WikiTree và panel Links của S05. Vùng đọc dùng hết chiều rộng còn lại và căn cùng header với lề 16px trên mobile, 24px từ tablet; không giữ cột 720px căn giữa trên desktop. [Ảnh trang đọc màn hình rộng](wiki-graph/reader-wide.png).

1. Mở `/wiki?page=overfitting` → **Edit page** → sửa Markdown. Gõ `[[`, dùng ↑/↓ và Enter hoặc click để chèn trang; Escape đóng gợi ý. Preview cập nhật ngay.
2. **Save changes** → **Read page** để đọc nội dung vừa lưu → **History** để chọn revision và xem diff. **Restore selected revision** → xác nhận; lịch sử cũ được giữ lại. Rời editor khi còn thay đổi sẽ hỏi giữ lại hoặc bỏ bản nháp.
3. Mở **Graph** → chọn **Focus page** → **Local view** để xem cả liên kết đi và đến trong một bước. Click nút hoặc focus liên kết nút rồi Enter để mở đúng trang Wiki. **Page details** hiển thị outgoing links và backlinks.
4. Mở **Lint report** → chọn loại vấn đề → **Review** → đọc bằng chứng và gợi ý → **Open supporting source** hoặc **Review page**. **Run lint** minh họa trạng thái chạy và làm mới thời gian báo cáo mẫu; không chạy bộ phân tích thật.

Canvas hỗ trợ kéo để pan, nút zoom/reset và bàn phím: focus canvas rồi dùng phím mũi tên, `+`, `-`. Nút mồ côi được đặt riêng để không ép cụm còn lại thành các nhãn chồng nhau. Trên tablet, Links và Finding details dùng dialog responsive của S05; editor và diff xếp dọc khi thiếu chiều rộng. Theme lấy từ shell.

## Trạng thái kiểm tra

Thêm `state=loading`, `state=empty` hoặc `state=error` vào bất kỳ route nào trong bảng, ví dụ `/wiki/edit?page=overfitting&state=error`. Loading hiện Skeleton, empty dùng EmptyState, error dùng Alert và **Try again**. Retry bỏ riêng tham số trạng thái và giữ trang đang chọn.

- `/wiki/edit?page=overfitting&save=error`: lần lưu đầu báo lỗi, giữ nguyên bản nháp; bấm **Save changes** lại để thử thành công.
- `/wiki/lint`: nhập chuỗi không tồn tại để kiểm tra danh sách lọc rỗng; **Clear filters** phục hồi.
- `/graph?page=bias-variance&view=local`: local view của trang mồ côi; bỏ chọn Concepts để kiểm tra bộ lọc không có kết quả.
- `/wiki?page=unknown`: lỗi không tìm thấy trang; chọn trang khác trong Wiki pages.

## Dữ liệu và phạm vi

`mocks/wiki.ts` cung cấp tám trang và revision dùng chung giữa Wiki/Graph. Chỉnh sửa và khôi phục chỉ tồn tại trong bộ nhớ của tab; reload sẽ khởi tạo lại mẫu. Wikilink, backlinks và cạnh graph được suy ra từ nội dung hiện tại. Báo cáo lint là bốn finding cố định để review bố cục và luồng; sửa nội dung chưa làm thay đổi các finding đó.

| User story | Phần được minh họa trong S13c                                                                             |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| F18        | Learning index, nguồn liên quan và revision do AI cập nhật; chưa có ingestion/agent thật                  |
| F19        | Mở và điều hướng trang; CRUD, đổi tên và di chuyển folder thuộc bước triển khai tính năng                 |
| F20        | Markdown, preview công thức, gợi ý wikilink, backlinks; thao tác AI với đoạn chọn chưa nằm trong mock này |
| F21        | Tìm trang qua WikiTree và gợi ý; tìm nguồn toàn workspace thuộc task nguồn                                |
| F22        | Lịch sử ba nguồn tác giả, so sánh và khôi phục có xác nhận                                                |
| F23        | Bốn loại finding, evidence, lọc và đường dẫn sửa trang                                                    |
| F24        | Code block hiển thị an toàn; chưa chạy Mermaid/Chart.js trong mock                                        |
| F25        | Graph nội bộ, local view, lọc, zoom/pan và mở trang; graph công khai thuộc luồng chia sẻ                  |

Diff đánh dấu toàn khối thay đổi giữa phần đầu/cuối giống nhau, không phải diff theo từng từ. Markdown không thực thi raw HTML. Không thêm API, không thay token và không đổi component `ui/` của S05.

## Ảnh và kiểm thử

Ảnh desktop: [Editor](wiki-graph/editor.png), [Revision](wiki-graph/revisions.png), [Graph](wiki-graph/graph.png), [Lint](wiki-graph/lint.png).

Chạy `cd apps/web`, `npm run dev` để review; `npm run test:ui -- tests/ui/wiki-graph.spec.ts` kiểm tra hai luồng nghiệm thu, lưu lỗi/bản nháp, lint, trạng thái và viewport sáng/tối. Playwright lưu ảnh desktop/tablet vào `apps/web/test-results/`.
