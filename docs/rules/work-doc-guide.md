# Hướng dẫn viết work doc

| Thông tin        | Nội dung                                                      |
| ---------------- | ------------------------------------------------------------- |
| Task             | [KPA S07: rules] https://bro73.atlassian.net/browse/SCRUM-301 |
| Người làm docs   | Từ Phúc Nguyên                                                |
| Người review     | Dương Hồng Minh, Hải Đăng                                     |
| Version hiện tại | 3                                                             |

| Version | Người làm docs | Thay đổi                                                                              |
| ------- | -------------- | ------------------------------------------------------------------------------------- |
| 1       | Từ Phúc Nguyên | Bản đầu                                                                               |
| 2       | Từ Phúc Nguyên | Khuôn thiết kế, tài liệu thêm mục "Kiểm tra đã chạy" và "PR"; mọi khuôn đều có mục PR |
| 3       | Từ Phúc Nguyên | Mục PR chỉ ghi PR của chính task; việc của task khác ghi ở work doc của task đó       |

Quy tắc ngắn nằm ở [working-rules.md](working-rules.md). File này hướng dẫn chi tiết cách viết work
doc và phân biệt với knowledge doc.

## 1. Work doc và knowledge doc

|             | Work doc                                                                                                             | Knowledge doc                                                                       |
| ----------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Mục đích    | Báo cáo kết quả của một task: làm gì, ra kết quả gì, quyết định riêng và đánh đổi, kiểm tra đã chạy, PR, việc còn mở | Quy ước và tài liệu tham chiếu dùng lại cho mọi task                                |
| Độc giả     | Người review task, người sau cần biết vì sao task được làm như vậy                                                   | Cả nhóm, mỗi khi code hoặc thiết kế                                                 |
| Vòng đời    | Viết một lần khi task xong; sau đó chỉ bổ sung khi PR của task còn sửa                                               | Cập nhật mỗi khi quy ước hoặc thiết kế đổi                                          |
| Tên file    | `docs/work/<jira-key>-<slug>.md`, chữ thường                                                                         | Theo chủ đề, kebab-case, không mang mã Jira                                         |
| Ai cập nhật | Người làm task                                                                                                       | Người làm task đổi quy ước đó; owner trong `CODEOWNERS` review                      |
| Ví dụ       | `work/scrum-296-hld.md`, `work/scrum-301-coding-rules-and-tooling.md`                                                | `coding-rules.md`, `working-rules.md`, `work-doc-guide.md`, `hld.md`, `db/`, `lld/` |

Quyết định trong work doc mà cả nhóm phải theo lâu dài thì chuyển vào knowledge doc tương ứng; work
doc chỉ link tới.

## 2. Đầu file

Mọi work doc bắt đầu bằng bảng thông tin (Task, PR, Người làm docs, Người review, Version hiện tại)
và bảng version (Version, Ngày, Người làm docs, Thay đổi), như các file trong `docs/work/`.

## 3. Khuôn theo loại task

Chọn một khuôn và giữ đúng tên, thứ tự mục của khuôn đó. Mục không áp dụng thì bỏ, không để trống.
Mục PR chỉ ghi PR của chính task, không liệt kê PR hay việc của task khác; việc đó ghi ở work doc của
task kia. Không thêm mục riêng ngoài khuôn; nội dung không vừa mục nào thì đặt vào mục gần nhất (ví dụ mô tả
sơ đồ thuộc "Kết quả"). Khuôn thiếu mục thật sự cần thì sửa file này trước.

### 3.1. Tính năng, code

| Mục                    | Viết gì                                                     |
| ---------------------- | ----------------------------------------------------------- |
| Task làm gì            | Một đến hai câu: tính năng nào, cho ai                      |
| Kết quả                | Cái chạy được: endpoint, màn hình, module; cách tự kiểm tra |
| Quyết định và đánh đổi | Bảng: quyết định, phương án khác, lý do chọn, đánh đổi      |
| Kiểm tra đã chạy       | Lệnh và kết quả thật (số test qua, lỗi còn lại)             |
| PR                     | Link                                                        |
| Còn mở                 | Việc chưa làm, kèm task hoặc điều kiện sẽ làm               |

### 3.2. Sửa bug

| Mục                          | Viết gì                                                |
| ---------------------------- | ------------------------------------------------------ |
| Triệu chứng và cách tái hiện | Người dùng thấy gì; các bước tái hiện                  |
| Nguyên nhân gốc              | Dòng code hoặc giả định sai, không chỉ chỗ lỗi hiện ra |
| Cách sửa                     | Thay đổi gì và vì sao sửa ở đó                         |
| Test chống tái phát          | Tên test, test đó fail trước khi sửa                   |
| Ảnh hưởng                    | Chỗ khác dùng cùng code hoặc cùng giả định             |
| PR                           | Link                                                   |
| Còn mở                       | Việc liên quan chưa sửa                                |

### 3.3. Thiết kế, tài liệu (HLD, LLD, DB)

| Mục                         | Viết gì                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------- |
| Kết quả                     | Link tới knowledge doc và sơ đồ; mỗi phần chứa gì                                                       |
| Cách làm                    | Các bước thực hiện: đọc gì, rà gì, đối chiếu với gì                                                     |
| Quyết định và đánh đổi      | Bảng: quyết định, phương án khác, lý do chọn, đánh đổi, hệ quả với từng phía (Java, Python, web)        |
| Chỗ khác đề cương hoặc Jira | Đề cương ghi gì, thiết kế chọn gì, vì sao                                                               |
| Phạm vi đã đổi              | Output thêm hoặc bớt so với Jira; description Jira đã sửa chưa                                          |
| Kiểm tra đã chạy            | Đối chiếu với code, validator sơ đồ, lệnh đã chạy và kết quả                                            |
| PR                          | Link PR của task và những gì PR đó sửa ngoài tài liệu thiết kế (ví dụ chú thích code cho khớp thiết kế) |
| Còn mở                      | Khớp với mục còn mở của knowledge doc                                                                   |

### 3.4. Refactor, hạ tầng, công cụ

| Mục                     | Viết gì                                                |
| ----------------------- | ------------------------------------------------------ |
| Mục tiêu                | Vấn đề cần giải quyết hoặc thứ cần dựng                |
| Thay đổi                | File, cấu hình, công cụ đã thêm hoặc đổi               |
| Quyết định và đánh đổi  | Bảng: quyết định, phương án khác, lý do chọn, đánh đổi |
| Rủi ro và cách kiểm tra | Cái có thể hỏng và lệnh đã chạy để chắc là không hỏng  |
| PR                      | Link                                                   |
| Còn mở                  | Việc chưa làm                                          |

### 3.5. Nghiên cứu, spike

| Mục                 | Viết gì                                 |
| ------------------- | --------------------------------------- |
| Câu hỏi             | Câu cần trả lời và vì sao cần           |
| Phương án đã thử    | Từng phương án và cách thử              |
| Kết luận và số liệu | Kết quả đo được, nguồn                  |
| Đề xuất             | Chọn gì cho dự án, điều kiện để xem lại |

## 4. Quy tắc viết

| Mục              | Quy tắc                                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Nội dung         | Viết kết quả và lý do. Không kể hội thoại hay ai nói gì lúc nào. Riêng mục "Cách làm" được kể các bước thực hiện                      |
| Quyết định       | Mỗi quyết định có phương án khác, lý do chọn và đánh đổi                                                                              |
| Chưa chốt        | Ghi "Chưa chốt" kèm điều kiện hoặc thời điểm chốt                                                                                     |
| Số liệu, lệnh    | Chỉ ghi lệnh đã chạy thật và kết quả thật                                                                                             |
| Tham chiếu ngoài | Không nhắc dự án hay sản phẩm khác làm so sánh. Chỉ nhắc thư viện, công cụ, tài liệu giao nộp (ví dụ đề cương SP27_TamTTT_KnowPathAI) |
| Trình bày        | Dùng bảng khi so sánh; không in đậm tràn lan; không câu mở bài, kết bài                                                               |
| AI hỗ trợ        | Một câu: phần nào có Claude Code hỗ trợ và người làm kiểm tra bằng cách nào                                                           |
| Độ dài           | Đủ để người mới hiểu vì sao task ra như vậy mà không phải hỏi người làm                                                               |

## 5. Ví dụ

Trích từ [work/scrum-296-hld.md](../work/scrum-296-hld.md), mục "Quyết định và đánh đổi":

| Quyết định                                      | Phương án khác                                                     | Lý do chọn                                                                                                   | Đánh đổi                    |
| ----------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | --------------------------- |
| Cổng MCP ở core, gọi `ai` cho `search` và `ask` | MCP ở Python như đề cương, cho Python gọi ngược một API nội bộ hẹp | `read_page`, `write_page`, token đọc/ghi và revision là dữ liệu và quyền của core; không cần đường gọi ngược | Lệch đề cương ở vị trí cổng |
| Worker thử lại 3 lần rồi vào dead-letter queue  |                                                                    | Mặc định ban đầu, chỉnh khi làm khung worker (K1.4)                                                          |                             |

Nhóm dùng Claude Code có thể dựa vào file này khi viết work doc. Việc đóng gói thành skill
(`.claude/skills`) thuộc task S09, chưa làm ở đây.
