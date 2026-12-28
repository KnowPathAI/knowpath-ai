# SCRUM-323 · Phân tích tài khoản, workspace, quyền và Generation Studio

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-323](https://bro73.atlassian.net/browse/SCRUM-323) |
| Người làm docs | Nguyễn Hữu Minh Tuấn |
| Người review | Dương Hồng Minh |
| Version hiện tại | 2 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 28/12/2026 | Nguyễn Hữu Minh Tuấn | Phân tích auth, workspace và generation |
| 2 | 28/12/2026 | Nguyễn Hữu Minh Tuấn | Tách lỗi tạm thời và lỗi cấu hình, chốt K3 và M3 |

## Kết quả

[Phần A](../research/sprint-1/05-tuan.md#phần-a--phân-tích-module) có đầu vào, đầu ra, quyền theo chức năng, ma trận vai trò, thay đổi database và luồng từ nguồn đến video. [Phần minh chứng](../research/sprint-1/05-tuan.md#phần-a--sơ-đồ-và-xác-nhận-phụ-thuộc) có ba sơ đồ và xác nhận của các bên.

## Cách làm

Đối chiếu [HLD](../hld.md), [thiết kế database](../db/design.md), migration V1 đến V7 và [mock UI](../ui/account-generation.md). Hỏi từng bên liên quan trên Jira và dẫn link câu trả lời.

## Quyết định và đánh đổi

Các quyết định nằm ở [bảng đã chốt](../research/sprint-1/05-tuan.md#đã-chốt-trong-phạm-vi-của-tuấn) và [bảng bất đồng](../research/sprint-1/05-tuan.md#bất-đồng-cần-xử-lý) của tài liệu.

## Kiểm tra đã chạy

Dựng thử ba sơ đồ bằng Mermaid CLI. Kiểm tra số cột của các bảng và liên kết trong tài liệu. Chưa chạy luồng dịch vụ, dữ liệu mẫu là giả định.

## Còn mở

- Nguyên chưa chốt model đọc tiếng Việt (N2).
- Ba câu hỏi chốt khi làm LLD: H3, N4, N5.
