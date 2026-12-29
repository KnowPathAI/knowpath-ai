# SCRUM-317 · Phân tích Chat, Agent, MCP, Gateway và Admin

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-317](https://bro73.atlassian.net/browse/SCRUM-317) |
| Spec | [Chat, MCP, Gateway và Admin](../specs/chat/scrum-317-chat-mcp-gateway-admin.md) |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh |
| Version hiện tại | 2 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 29/12/2026 | Từ Phúc Nguyên | Hoàn tất bản phân tích và bộ yêu cầu để review trước khi tạo PR |
| 2 | 29/12/2026 | Từ Phúc Nguyên | Sửa theo review: bảo mật Web/MCP, khoảng trống schema, đề xuất của Minh, câu hỏi còn mở, module doc MCP/Gateway/Admin |

## Kết quả

[Phần A](../research/sprint-1/02-nguyen.md#phần-a--phân-tích-module) có phạm vi, chức năng, dữ liệu/quyền, ranh giới module và khoảng trống so với code/schema. [Minh chứng A](../research/sprint-1/02-nguyen.md#phần-a--sơ-đồ-và-xác-nhận-phụ-thuộc) có bốn sơ đồ, bảng phụ thuộc và trạng thái xác nhận. [Module doc](../specs/chat/README.md) giữ các quyết định lâu dài.

## Cách làm

Đối chiếu đề cương DOCX, HLD/DB, mock UI và code hiện có; ghi kết quả phỏng vấn chủ module vào spec. Cập nhật nền nhánh theo `dev` và đối chiếu tài liệu Tuấn/Hải Đăng mới merge. Quyết định riêng của [MCP](../specs/mcp/README.md), [LLM Gateway](../specs/llm-gateway/README.md) và [Admin](../specs/admin/README.md) nằm ở module doc tương ứng.

## Quyết định và đánh đổi

Xem [yêu cầu đã chốt](../specs/chat/scrum-317-chat-mcp-gateway-admin.md#4-yêu-cầu-đã-chốt), [quyết định kỹ thuật](../specs/chat/scrum-317-chat-mcp-gateway-admin.md#5-quyết-định-kỹ-thuật). Không coi thông số nháp hoặc khả năng của sản phẩm tham khảo là kết quả kiểm chứng của KnowPathAI.

## Chỗ khác đề cương hoặc Jira

| Đề cương ghi | Spec chọn | Lý do |
|---|---|---|
| F13: bấm citation mở đúng trang hoặc đoạn video | Bấm lần đầu hiện đoạn trích, bấm tiếp mới mở trang/mốc video | Lựa chọn UX của chủ module |
| Không có Research mode | Thêm Research, tối đa 50 lượt, có PDF (mở rộng) | Chủ module đưa vào phạm vi cả kỳ |
| Không có Web Search | Thêm Web Search khi admin cho phép và người dùng đồng ý (mở rộng) | Chủ module yêu cầu, người dùng kiểm soát việc ra web |
| F36: token chỉ đọc hoặc đọc-ghi | Thêm OAuth và quyền Xóa tách riêng, gồm xóa nguồn (mở rộng) | Quyền ghi không tự cho phép xóa |
| F36: `write_page` | Chỉ ghi qua AI Wiki, không nhận nội dung agent ngoài soạn | Chủ module chọn luồng B |
| F39: bản bị gắn cờ chờ admin | Mọi bản công khai đều chờ admin duyệt | AI có thể sai dù không gắn cờ |
| F40: hiện kết quả đánh giá AI | Đánh giá chỉ cho đội phát triển/testing, không lên Admin | Không phải thông tin vận hành sản phẩm |

Chưa sửa tài liệu đăng ký hay code giao diện. Chỗ mock khác yêu cầu nằm trong [tài liệu mock](../ui/qa-admin.md).

## Phạm vi đã đổi

Thêm spec, module doc cho chat, MCP, LLM Gateway, Admin và ghi chú lệch yêu cầu trên tài liệu mock. Phần B của SCRUM-318 giữ nguyên.

## Kiểm tra đã chạy

Xem [kiểm tra bàn giao](../specs/chat/scrum-317-chat-mcp-gateway-admin.md#71-kiểm-tra-bàn-giao). Các tiêu chí chưa được kiểm chứng hoặc chưa có xác nhận liên module vẫn ghi rõ, không dùng kết quả rà tài liệu thay cho test runtime.

## Còn mở

Theo [mục 6 spec](../specs/chat/scrum-317-chat-mcp-gateway-admin.md#6-câu-hỏi-còn-mở): chờ Minh (contract retrieval, citation nguồn ẩn, chọn nhiều folder), Hải Đăng (ghi Wiki qua MCP không cần xác nhận), Tuấn và Khoa (vai trò từng công cụ, TTS), cùng [đối chiếu liên module](../specs/chat/scrum-317-chat-mcp-gateway-admin.md#59-đối-chiếu-liên-module). Chưa coi các giao diện đã thống nhất.
