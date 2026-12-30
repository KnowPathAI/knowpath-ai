# Luồng người dùng: Chat có citation, MCP và Admin

| Thông tin        | Nội dung                                                         |
| ---------------- | ---------------------------------------------------------------- |
| Task             | [KPA S13b: mock UI] https://bro73.atlassian.net/browse/SCRUM-308 |
| Người làm docs   | Từ Phúc Nguyên                                                   |
| Người review     | Hải Đăng                                                         |
| Version hiện tại | 2                                                                |

| Version | Ngày       | Người làm docs | Thay đổi |
| ------- | ---------- | -------------- | -------- |
| 1       | 2026-12-21 | Từ Phúc Nguyên | Bản đầu  |
| 2 | 2026-12-29 | Từ Phúc Nguyên | Ghi chỗ mock khác yêu cầu đã chốt ở SCRUM-317 |

Mọi màn hình là mock: dữ liệu ở `apps/web/src/mocks/qa-admin.ts`, không gọi API. Mỗi trang xem được ba trạng thái bằng URL: thêm `?state=loading`, `?state=empty` hoặc `?state=error`. Bấm "Try again" ở trạng thái lỗi sẽ bỏ tham số này.

## 1. Chat có citation (`/qa`)

Hỏi luôn đọc toàn bộ tài liệu trong kho của workspace, không có bước chọn phạm vi và không có công tắc Knowledge Base; dòng nhỏ dưới ô nhập ghi "Searching all N documents". Đang viết dở mà đổi sang chat khác thì câu trả lời hiện trọn vẹn khi quay lại, và ô gửi ở chat khác không bị khóa.

| Bước | Người dùng làm                             | Hệ thống phản hồi                                                                                                                                                                                                                                                                                                                                                 |
| ---- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Mở `/qa`                                   | Chat đầu tiên đã có một câu hỏi và câu trả lời mẫu. Chat mới hiện trạng thái trống kèm ba câu hỏi gợi ý. Đầu chat có ô chọn model                                                                                                                                                                                                                                 |
| 2    | Gõ câu hỏi, nhấn Enter hoặc nút gửi        | Câu hỏi hiện ngay. Các bước mở sẵn khi câu trả lời đang viết, viết xong thì tự gập lại (bấm mũi tên để mở). Câu trả lời tự viết ra từng bước: mỗi bước tìm kiếm quay vòng rồi báo "N passages in <tên tài liệu>", bước Thinking hiện lý do, rồi thẻ nguồn, rồi chữ chạy dần và con trỏ nhấp nháy; xong mới hiện số citation và nút Save to wiki, Report a problem |
| 3    | Xem câu trả lời                            | Dòng "Searching / Searched with `Search knowledge base` “…”" cho biết agent đã tìm gì; thẻ nguồn (tên tài liệu, "From Uploads"); rồi nội dung có số citation                                                                                                                                                                                                      |
| 4    | Rê chuột hoặc bấm số citation              | Popover ngay tại chỗ chỉ hiện đoạn (chunk) được trích; chưa có trang xem nguồn                                                                                                                                                                                                                                                                                    |
| 5    | Xem thẻ nguồn                              | Thẻ chỉ hiển thị tên tài liệu, chưa bấm được                                                                                                                                                                                                                                                                                                                      |
| 6    | Gõ `/` hoặc bấm nút `+` ở ô nhập           | Menu: AI Agents, Prompt Library, Output Settings, Upload Files, Send Audio, Open Editor, kèm công tắc Thinking Mode và Background Mode (Background Mode chưa có tác dụng trong mock). Chọn agent hoặc prompt thì áp dụng; mục chưa có thì báo "not available in this mock"                                                                                        |
| 7    | Bật Thinking Mode trong menu rồi hỏi       | Câu trả lời có thêm bước "Thinking", viết xong hiện lý do suy luận                                                                                                                                                                                                                                                                                                |
| 8    | Bấm "Save to wiki" hoặc "Report a problem" | Hộp thoại lưu (tên trang, thư mục) hoặc báo sai (đáp án hoặc citation, ghi chú); xong hiện dòng xác nhận                                                                                                                                                                                                                                                          |

Trạng thái: loading (skeleton), empty (chat mới), error khi tải chat (`?state=error`), error khi viết câu trả lời (gõ câu hỏi có từ "lỗi" hoặc "error", bấm "Try again" thì ra câu trả lời).

## 2. MCP (`/mcp`, `/mcp/:id`)

| Bước | Người dùng làm                     | Hệ thống phản hồi                                                                                                                                               |
| ---- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Mở `/mcp`                          | Danh sách client có logo, chia "Connected" (đã có token, ghi số token) và "Available". Có ô tìm và bộ lọc All hoặc Connected                                    |
| 2    | Bấm một client                     | Trang chi tiết: mô tả ngắn, mục Tokens, mục Connect (endpoint, đoạn cấu hình mẫu), cột thông tin bên phải; tab Permissions cho biết tool nào token nào gọi được |
| 3    | Bấm "Create token"                 | Hộp thoại: tên, quyền, thời hạn. Đổi quyền thì danh sách tool đổi theo. Thiếu tên thì báo lỗi                                                                   |
| 4    | Bấm "Create token" trong hộp thoại | Hiện token một lần với nút Reveal và Copy; ẩn đi là không xem lại. Bấm Done thì token vào danh sách và số token ở trang danh sách tăng                          |
| 5    | Bấm "Revoke" ở một token           | Hộp thoại xác nhận; đồng ý thì hàng biến mất và có dòng thông báo                                                                                               |

Trạng thái: loading, empty ("No MCP clients yet" ở danh sách, "No tokens yet" ở chi tiết), error.

## 3. Admin

Menu bên trái có bốn mục. Trang đầu có ba tab.

**Models and quota (`/admin`)**:

- Models (bố cục ba cột): cột trái là provider có logo và số model đang bật, bánh răng mở cài đặt provider; cột giữa là danh sách model có công tắc, tìm kiếm; cột phải là chi tiết model (Overview: ID, provider, context, giá, tính năng, tool của provider; Parameters: temperature, max tokens, top P). Bấm "Save parameters" lưu tham số theo từng model và hiện lại khi mở lại tab Parameters hoặc đổi model rồi quay lại (chưa giữ sau khi tải lại trang). "Set as default" đổi model mặc định; model mặc định không tắt được cho tới khi chọn model khác. Thêm model trùng ID bị từ chối. Nút "Add custom model" ở đầu trang mở hộp thoại hai chế độ (Create Manually, Import JSON); chế độ tay có các tab Authentication, Pricing, Capabilities, Request Options và nút "Test & Save".
- API keys: các provider theo thứ tự fallback (provider bật đầu tiên là Primary). Mũi tên đổi thứ tự, công tắc bật tắt, "Test connection" (Ollama cố ý báo lỗi), "Edit" mở hộp thoại.
- Quota: ba thẻ tổng quan (token đã dùng, số mục gần chạm hạn mức, số mục đã chạm), rồi hai bảng workspace và học viên, mỗi hàng có thanh tiến độ và nhãn trạng thái; "Edit limit" đổi hạn mức, để trống là không giới hạn. Hạn mức đã lưu được giữ khi chuyển sang tab khác rồi quay lại (chưa giữ sau khi tải lại trang).

**Users (`/admin/users`)**: tìm theo tên hoặc email, lọc theo trạng thái, phân trang 5 người mỗi trang, Suspend hoặc Restore, Delete có hộp thoại xác nhận.

**Monitoring (`/admin/monitoring`)**: chọn 24h, 7d hoặc 30d. Gồm số liệu chính (câu hỏi, độ trễ p95, token, chi phí), biểu đồ độ trễ và token, bảng sức khỏe dịch vụ, bảng job nền, kết quả đánh giá AI từ CI so với mục tiêu.

**Activity log (`/admin/activity`, F38)**: bảng ai làm gì và lúc nào (đăng nhập, đăng nhập thất bại, tạo, sửa, xóa, khóa, đổi hạn mức, đổi provider, thu hồi token). Tìm theo email, lọc theo khoảng thời gian (24h, 7d, 30d) và hành động, "Clear filters", nút tải lại, phân trang 10 dòng. Bấm mũi tên ở đầu dòng để mở chi tiết: loại và tên đối tượng, người làm, vai trò, kết quả, thời gian xử lý, IP, trình duyệt, mã yêu cầu, lỗi nếu có, và mục "What changed" (giá trị trước và sau). Đăng nhập để màu trung tính, thay đổi dữ liệu có màu, thao tác nguy hiểm màu đỏ. Thời điểm "bây giờ" của mock cố định ở `AUDIT_NOW`.

## 4. Việc còn mở

- Agent Mode dạng deep research (chạy lâu, báo tiến độ): hiện mới có khối "Steps" trong câu trả lời. Yêu cầu Research đã chốt, xem mục 5.
- Citation tới trang PDF hoặc đoạn video: mock chỉ mở chunk văn bản.
- Logo (9 file SVG ở `apps/web/public/logos`) lấy từ bộ LobeHub Icons để minh họa; logo thuộc về chủ thương hiệu và trái quy tắc "không dùng logo của sản phẩm khác" trong `docs/ui/design-system.md`, cần Hải Đăng quyết định giữ hay bỏ. Bỏ thì xóa trường `src` trong mock, `BrandLogo` tự quay về huy hiệu chữ cái. VS Code chưa có logo nên luôn là huy hiệu chữ cái.
- Màn học viên tự nhập API key riêng (BYOK, F37 phía học viên) chưa làm theo quyết định của người làm; kiểm duyệt wiki công khai cũng chưa có màn hình.
- Chọn phạm vi hỏi (thư mục, vài tài liệu): mock chưa có, yêu cầu đã chốt khác, xem mục 5.

## 5. Chỗ mock khác yêu cầu đã chốt (SCRUM-317)

Các mục trên mô tả đúng mock hiện tại. Khi đồng bộ giao diện thì theo [spec SCRUM-317](../specs/chat/scrum-317-chat-mcp-gateway-admin.md). Chưa sửa code mock.

| Mock hiện tại | Yêu cầu đã chốt |
|---|---|
| Hỏi luôn đọc cả kho, không chọn phạm vi | Chọn folder hoặc tài liệu bằng nhãn (F14) |
| Deep research chỉ có khối "Steps" | Research tối đa 50 lượt, báo cáo trong chat và tải PDF; Web Search có nút và cần đồng ý |
| Quota theo workspace và học viên | Quota AI theo người dùng; giới hạn số thành viên là giới hạn riêng |
| Monitoring hiện kết quả đánh giá AI từ CI | Bỏ khỏi Admin sản phẩm (Q44) |
| "Report a problem" chỉ ghi chú | Gửi câu hỏi, câu trả lời/citation và lý do; người xử lý không mở được cả chat (Q72) |
| Token MCP thủ công, chưa có OAuth và quyền Xóa | Thêm OAuth, quyền Xóa tách riêng |
| Token cho chọn không hết hạn | Bắt buộc có hạn, mặc định 90 ngày |
| Chưa có màn nhập API key riêng | Người dùng lưu nhiều khóa, chọn khóa active trong Cài đặt |
| Chưa có màn kiểm duyệt Wiki công khai | Admin duyệt hoặc từ chối kèm lý do |
