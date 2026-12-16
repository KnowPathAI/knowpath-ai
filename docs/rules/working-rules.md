# Quy tắc làm việc

| Thông tin        | Nội dung                                                      |
| ---------------- | ------------------------------------------------------------- |
| Task             | [KPA S07: rules] https://bro73.atlassian.net/browse/SCRUM-301 |
| Người làm docs   | Từ Phúc Nguyên                                                |
| Người review     | Dương Hồng Minh, Hải Đăng                                     |
| Version hiện tại | 4                                                             |

| Version | Người làm docs | Thay đổi                                                                                                                                   |
| ------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 1       | Từ Phúc Nguyên | Bản đầu                                                                                                                                    |
| 2       | Từ Phúc Nguyên | Chuyển hướng dẫn chi tiết về work doc sang `work-doc-guide.md`                                                                             |
| 3       | Từ Phúc Nguyên | Thêm quy trình Jira: trạng thái, Evidence, Reviewer và ưu tiên Reviewer theo loại task, duyệt, Done, task nhiều PR, hạn, thông báo Discord |
| 4       | Từ Phúc Nguyên | Reviewer được phép nhiều người (ít nhất 1); Jira đã chặn chuyển In Review khi thiếu Reviewer hoặc Evidence                                 |

Quy tắc code nằm ở [coding-rules.md](coding-rules.md). File này ghi cách nhóm làm một task, từ
Jira đến PR và tài liệu.

## 1. Work doc cho mỗi task

| Mục                | Quy tắc                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Có work doc        | Mỗi task Jira có một work doc `docs/work/<jira-key>-<slug>.md` (chữ thường), tạo trong cùng PR của task                                        |
| Nội dung           | Theo khuôn của loại task trong [work-doc-guide.md](work-doc-guide.md); tối thiểu: task làm gì, quyết định riêng và lý do, link PR, việc còn mở |
| Quyết định lâu dài | Chuyển vào knowledge doc tương ứng; work doc chỉ link tới                                                                                      |
| Đổi phạm vi        | Làm khác mô tả Jira thì sửa description Jira cho khớp và ghi lý do vào work doc                                                                |

## 2. PR và commit

| Mục                | Quy tắc                                                                         |
| ------------------ | ------------------------------------------------------------------------------- |
| Phạm vi PR         | Mỗi PR chỉ chứa file của task đó                                                |
| Tiêu đề PR, commit | `type(scope): description`, chi tiết ở [coding-rules.md](coding-rules.md) mục 2 |
| Mô tả PR           | Điền đủ mọi mục của `.github/PULL_REQUEST_TEMPLATE.md`                          |

## 3. Tài liệu

| Mục      | Quy tắc                                                                                                                                                                                                  |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ngôn ngữ | Tài liệu làm việc trong repo (`docs/`, trừ `README.md`) viết tiếng Việt. Mọi `README.md` và tài liệu nộp giảng viên viết tiếng Anh. Code và comment tiếng Anh ([coding-rules.md](coding-rules.md) mục 2) |
| Sơ đồ    | Chỉ commit ảnh `.png` vào `docs/`, không commit file nguồn `.drawio`                                                                                                                                     |
| Đặt tên  | Theo [docs/README.md](../README.md); tài liệu trên Drive theo [drive-naming.md](drive-naming.md)                                                                                                         |

## 4. Trạng thái Jira

| Trạng thái  | Ý nghĩa                                                  | Ai chuyển vào   |
| ----------- | -------------------------------------------------------- | --------------- |
| To Do       | Chưa bắt đầu                                             | PM khi tạo task |
| In Progress | Đang làm, hoặc đang sửa theo góp ý review                | Người làm       |
| In Review   | Đã xong, chờ duyệt. Phải có **Evidence** và **Reviewer** | Người làm       |
| Done        | Đã duyệt; task có PR thì mọi PR đã merge                 | Xem mục 5.6     |
| Cancelled   | Hủy, không làm nữa. Comment lý do trên task              | PM              |

## 5. Luồng một task

### 5.1. Bắt đầu

| Mục        | Quy tắc                                                                                                                    |
| ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| Nhận task  | Chuyển **In Progress** khi bắt đầu làm, không để To Do trong lúc đang làm                                                  |
| Branch, PR | Theo mục 2 và [coding-rules.md](coding-rules.md). Mô tả mọi PR ghi Jira key (`SCRUM-XXX`) để bot và reviewer tìm được task |

### 5.2. Chuyển sang In Review

Chỉ chuyển khi đủ cả ba:

| Mục                  | Quy tắc                                                                                                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Evidence             | Field **Evidence** trên Jira có bằng chứng đã xong: link **mọi** PR của task, link tài liệu (repo hoặc Drive), ảnh chụp hoặc kết quả test khi cần. Không có Evidence thì không chuyển In Review         |
| Reviewer             | Field **Reviewer** trên Jira gồm **ít nhất một** người chịu trách nhiệm duyệt task (Jira chặn chuyển In Review khi để trống). Cần nhiều người xem trước khi merge thì thêm vào field. Chọn theo mục 5.3 |
| Reviewer trên GitHub | Mọi Reviewer của Jira phải được request review trên **mọi** PR của task. Có thể nhờ thêm người khác review code, nhưng người duyệt task vẫn là Reviewer trên Jira                                       |

Khi task sang In Review, bot báo các Reviewer trên Discord (ping tất cả) ([discord-notifications.md](discord-notifications.md)).

### 5.3. Chọn Reviewer

Ai review cũng được, nhưng **ưu tiên** theo thứ tự trong bảng: chọn người số 1, không được thì người số 2, rồi số 3. Task thuộc nhiều loại thì chọn theo
phần chính của task (phần chiếm nhiều thay đổi nhất).

| Loại task    | Dấu hiệu                                                                                                 | Thứ tự ưu tiên Reviewer                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Coding (dev) | Code tính năng ở `services/core`, `services/ai` (phần không phải AI), API, database                      | 1. Khoa (Phạm Đăng Khoa) → 2. Tuấn (Nguyễn Hữu Minh Tuấn) → 3. Nguyên (Từ Phúc Nguyên) |
| AI           | Prompt, pipeline AI, RAG, agent, LLM Gateway, eval (`prompts/`, `evals/`, module AI trong `services/ai`) | 1. Nguyên (Từ Phúc Nguyên) → 2. Minh (Hồng Minh Dương)                                 |
| Document     | Tài liệu trong `docs/` hoặc trên Drive: HLD, LLD, báo cáo, nghiên cứu, quy tắc                           | 1. Minh (Hồng Minh Dương) → 2. Nguyên (Từ Phúc Nguyên)                                 |
| DevOps       | `infra/`, Docker, CI/CD (`.github/`), môi trường, secret                                                 | 1. Nguyên (Từ Phúc Nguyên) → 2. Đăng (Hải Đăng)                                        |
| UI           | `apps/web`: giao diện, component, mock UI, design system                                                 | 1. Đăng (Hải Đăng) → 2. Minh (Hồng Minh Dương)                                         |

| Trường hợp                       | Quy tắc                                                                                                                                                     |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Không tự review                  | Người làm task không làm Reviewer của chính task đó. Người số 1 trùng với người làm thì chọn người số 2 (ví dụ Nguyên làm task AI thì Minh review)          |
| Người ưu tiên bận                | Chọn người tiếp theo trong thứ tự và comment lý do trên task; không để task chờ quá 1 ngày làm việc. Hết người trong thứ tự thì chọn bất kỳ thành viên khác |
| Code thuộc module của người khác | Reviewer vẫn theo bảng trên; nhờ thêm người phụ trách module ([module-owners.md](module-owners.md)) review code trên GitHub nếu PR đụng sâu vào module đó   |
| PM chỉ định                      | PM có thể chỉ định Reviewer khác bảng; ghi trong comment task                                                                                               |

### 5.4. Review

| Kết quả                                             | Reviewer làm                                                                                | Người làm làm                                                                            |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Đạt, task có PR                                     | **Approve mọi PR** của task trên GitHub. Approve PR là duyệt task                           | Merge (mục 5.5)                                                                          |
| Đạt, task không có PR (tài liệu Drive, nghiên cứu…) | Comment `Duyệt` trên Jira và chuyển task sang **Done**                                      | —                                                                                        |
| Chưa đạt                                            | **Request changes** trên PR, hoặc comment trên Jira nếu task không có PR, ghi rõ cần sửa gì | Chuyển task về **In Progress**, sửa xong chuyển lại **In Review** (bot báo lại Reviewer) |

Reviewer duyệt trong vòng 1 ngày làm việc kể từ khi được báo. Không kịp thì báo PM để đổi Reviewer.

### 5.5. Merge PR

| Mục                     | Quy tắc                                                                                                                                                                 |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Điều kiện một PR "xanh" | Mọi Reviewer được gán đã approve, check bắt buộc pass, nhánh đã cập nhật với `dev` (nếu GitHub báo _out-of-date_ thì bấm **Update branch** hoặc `git merge origin/dev`) |
| Task có nhiều PR        | Chỉ merge khi **tất cả** PR của task đều xanh. Một PR chưa xanh thì chưa merge PR nào của task, để `dev` không chứa task làm dở                                         |
| Thứ tự                  | PR phụ thuộc nhau thì merge theo thứ tự phụ thuộc, ghi thứ tự trong mô tả PR                                                                                            |
| Không bỏ qua luật       | Không dùng quyền admin để merge khi PR chưa xanh                                                                                                                        |

### 5.6. Done

| Loại task   | Khi nào Done                             | Ai chuyển                     |
| ----------- | ---------------------------------------- | ----------------------------- |
| Có PR       | PR cuối cùng của task đã merge vào `dev` | Người làm, ngay sau khi merge |
| Không có PR | Reviewer duyệt trên Jira (mục 5.4)       | Reviewer                      |

Task Done thì không mở lại; phát sinh việc mới thì tạo task mới và link tới task cũ.

## 6. Hạn (due date)

| Mục      | Quy tắc                                                                                                                           |
| -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Có hạn   | Mọi task có due date                                                                                                              |
| Sắp trễ  | Báo PM và dời due date **trước** khi hết hạn, comment lý do trên task                                                             |
| Nhắc hạn | Bot nhắc 8:30 mỗi ngày: task quá hạn (đỏ) và hết hạn hôm nay (vàng), ping người làm và PM. Task Done hoặc Cancelled không bị nhắc |

## 7. Việc còn mở

| Mục                            | Trạng thái                                          |
| ------------------------------ | --------------------------------------------------- |
| PR cuối merge thì task tự Done | Đang làm tay (mục 5.6); có thể tự động bằng bot sau |
