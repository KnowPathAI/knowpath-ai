# <Jira-key>: <Tên task>

| Thông tin | Nội dung |
|---|---|
| Task | Link Jira |
| Module | Tên module (thư mục chứa file này) |
| Người làm | |
| Trạng thái | Đang làm / Chờ review / Xong |

Chép file này thành `docs/specs/<module>/<jira-key>-<slug>.md`. Khi yêu cầu đổi, sửa thẳng nội dung ở đây thay vì ghi thêm
lịch sử. Phần lâu dài sẽ được tóm tắt vào `README.md` của module khi task xong.

## 1. Mục tiêu

Một đến hai câu: làm gì, cho ai.

## 2. Tham chiếu

Module doc, tài liệu chung (`hld.md`, `db/`, `lld/`), spec của task khác, và chỗ đã bàn ngoài repo (comment PR, Jira, Discord, Drive).

## 3. Phạm vi

Làm:

-

Không làm:

-

## 4. Yêu cầu đã chốt

Yêu cầu business người dùng đã đồng ý, mỗi dòng một ý.

## 5. Quyết định kỹ thuật

| Quyết định | Lý do | Phương án khác | Lâu dài? |
|---|---|---|---|
| | | | Có / Không |

Dòng "Lâu dài: Có" sẽ được tóm tắt vào module doc khi task xong.

## 6. Câu hỏi còn mở

Câu liên quan vai trò, quyền, thư viện mới hoặc nghiệp vụ chưa rõ phải trả lời xong mới được code. Câu nhẹ hơn (ví dụ mặc định cấu hình được) có thể còn lại: ghi **người cần trả lời** và nhắc ở mục Verification của PR (nhóm "Chưa kiểm chứng").

## 7. Tiêu chí hoàn thành

Khuôn: *Khi [tình huống] thì [kết quả], kiểm bằng [test / lệnh / bước thử tay]*. Dòng không kiểm được ghi "không kiểm chứng được" và lý do.

Task đổi hành vi thì cân nhắc bốn nhóm, chỉ viết nhóm có liên quan (task nhỏ không cần đủ bốn): luồng thành công, đầu vào không hợp lệ, quyền truy cập và phạm vi dữ liệu, ảnh hưởng tới hành vi cũ. Ví dụ sửa flashcard: kiểm cả "chủ sở hữu sửa được" lẫn "người khác không sửa được", không chỉ "API trả 200".

- [ ]
