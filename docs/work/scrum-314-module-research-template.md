# SCRUM-314 · Mẫu nghiên cứu module

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-314](https://bro73.atlassian.net/browse/SCRUM-314) |
| Người làm docs | Dương Hồng Minh |
| Người review | Từ Phúc Nguyên |
| Version hiện tại | 2 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 23/12/2026 | Dương Hồng Minh | Soạn mẫu chung, năm mẫu cá nhân và hướng dẫn nghiệm thu |
| 2 | 23/12/2026 | Dương Hồng Minh | Bổ sung mẫu dữ liệu, quyền, xử lý bất đồng và người chấm sau review |

## Kết quả

[Mục lục Sprint 1](../research/sprint-1/README.md) liên kết tới Jira và phần cần viết. [Mẫu chung](../research/sprint-1/00-mau.md) có bảng phụ thuộc, mô phỏng, phiếu phản biện và thang điểm. Các file cá nhân chỉ gợi ý hướng phân tích.

## Cách làm

Đối chiếu [chủ module](../rules/module-owners.md), [HLD](../hld.md) và [thiết kế dữ liệu](../db/design.md). Mỗi cặp task phân tích và nghiên cứu dùng chung tình huống để người duyệt theo được dữ liệu qua các bước.

## Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do và hệ quả |
|---|---|---|
| Một file cho mỗi thành viên | Tách thành hai file theo giai đoạn | Giữ dữ liệu và giải pháp cạnh nhau. Cần cập nhật nhánh sau khi phần A được duyệt để tránh xung đột. |
| Một phiếu chung do reviewer B chấm | Hai phiếu độc lập | Reviewer A nhận xét trên PR. Reviewer B đối chiếu nhận xét đó khi chấm cả hai phần, tránh cộng điểm trùng. |
| Mô phỏng thủ công có nhãn giả định | Viết prototype | Phù hợp phạm vi nghiên cứu. Hiệu năng vẫn cần đo khi triển khai. |

## Kiểm tra đã chạy

Đã kiểm tra liên kết nội bộ, ánh xạ 11 task, người viết và reviewer. Đã kiểm tra 40 liên kết nội bộ, độ rộng các bảng theo số cột và ba câu hỏi phản biện ở mỗi mẫu. Phiếu chung cộng đủ 100 điểm. Người chấm trong từng file khớp với reviewer B trên Jira. Hai thông báo cần Khoa xác nhận đã có trong phần của Tuấn.

## Còn mở

Chờ reviewer xác nhận mẫu. Chủ module và bên nhận dữ liệu sẽ xác nhận các phụ thuộc trong phần A.
