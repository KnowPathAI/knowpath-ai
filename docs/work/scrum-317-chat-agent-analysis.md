# SCRUM-317 · Phân tích Chat, Agent, MCP, Gateway và Admin

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-317](https://bro73.atlassian.net/browse/SCRUM-317) |
| Spec | [Chat, MCP, Gateway và Admin](../specs/chat/scrum-317-chat-mcp-gateway-admin.md) |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh |
| Version hiện tại | 1 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 29/12/2026 | Từ Phúc Nguyên | Hoàn tất bản phân tích và bộ yêu cầu để review trước khi tạo PR |

## Kết quả

[Phần A](../research/sprint-1/02-nguyen.md#phần-a--phân-tích-module) có phạm vi, chức năng, dữ liệu/quyền, ranh giới module và khoảng trống so với code/schema. [Minh chứng A](../research/sprint-1/02-nguyen.md#phần-a--sơ-đồ-và-xác-nhận-phụ-thuộc) có ba sơ đồ, bảng phụ thuộc và trạng thái xác nhận. [Module doc](../specs/chat/README.md) giữ các quyết định lâu dài.

## Cách làm

Đối chiếu đề cương DOCX, HLD/DB, mock UI và code hiện có; ghi kết quả phỏng vấn chủ module vào spec. Cập nhật nền nhánh theo `dev` và đối chiếu tài liệu Tuấn/Hải Đăng mới merge. Nguồn WeKnora và giới hạn của việc tham khảo được ghi trong spec.

## Quyết định và đánh đổi

Xem [yêu cầu đã chốt](../specs/chat/scrum-317-chat-mcp-gateway-admin.md#4-yêu-cầu-đã-chốt), [thiết kế và tham khảo](../specs/chat/scrum-317-chat-mcp-gateway-admin.md#5-quyết-định-kỹ-thuật). Không coi thông số nháp hoặc khả năng của sản phẩm tham khảo là kết quả kiểm chứng của KnowPathAI.

## Chỗ khác đề cương hoặc Jira

Phạm vi cả kỳ, phần mở rộng và yêu cầu evaluation được phân biệt trong spec/bản phân tích; các mục khác DOCX hoặc mock được ghi rõ, chưa tự sửa tài liệu đăng ký hay code giao diện.

## Phạm vi đã đổi

Bổ sung spec/module doc và ghi chú lệch yêu cầu trên tài liệu mock. Phần B của SCRUM-318 giữ nguyên. Theo chỉ dẫn của Nguyên, chỉ commit/push để review, chưa tạo PR hoặc chuyển trạng thái Jira.

## Kiểm tra đã chạy

Xem [kiểm tra bàn giao](../specs/chat/scrum-317-chat-mcp-gateway-admin.md#71-kiểm-tra-bàn-giao). Các tiêu chí chưa được kiểm chứng hoặc chưa có xác nhận liên module vẫn ghi rõ, không dùng kết quả rà tài liệu thay cho test runtime.

## Còn mở

Contract liên module, phần quyền còn thiếu, lựa chọn triển khai và benchmark theo [mục 6 spec](../specs/chat/scrum-317-chat-mcp-gateway-admin.md#6-câu-hỏi-còn-mở) và [đối chiếu tài liệu mới](../specs/chat/scrum-317-chat-mcp-gateway-admin.md#513-đối-chiếu-tài-liệu-liên-module-trên-dev-trước-khi-bàn-giao). Chưa có đầy đủ xác nhận để coi các giao diện đã thống nhất; bản hiện tại được đẩy lên cho review trước PR theo yêu cầu.
