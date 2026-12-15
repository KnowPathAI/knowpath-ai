# Quy tắc làm việc

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S07: rules] https://bro73.atlassian.net/browse/SCRUM-301 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh, Hải Đăng |
| Version hiện tại | 3 |

| Version | Người làm docs | Thay đổi |
|---|---|---|
| 1 | Từ Phúc Nguyên | Bản đầu |
| 2 | Từ Phúc Nguyên | Chuyển hướng dẫn chi tiết về work doc sang `work-doc-guide.md` |
| 3 | Từ Phúc Nguyên | Thêm quy trình Jira: trạng thái, Evidence, Reviewer, duyệt, Done, task nhiều PR, hạn, thông báo Discord |

Quy tắc code nằm ở [coding-rules.md](coding-rules.md). File này ghi cách nhóm làm một task, từ
Jira đến PR và tài liệu.

## 1. Work doc cho mỗi task

| Mục | Quy tắc |
|---|---|
| Có work doc | Mỗi task Jira có một work doc `docs/work/<jira-key>-<slug>.md` (chữ thường), tạo trong cùng PR của task |
| Nội dung | Theo khuôn của loại task trong [work-doc-guide.md](work-doc-guide.md); tối thiểu: task làm gì, quyết định riêng và lý do, link PR, việc còn mở |
| Quyết định lâu dài | Chuyển vào knowledge doc tương ứng; work doc chỉ link tới |
| Đổi phạm vi | Làm khác mô tả Jira thì sửa description Jira cho khớp và ghi lý do vào work doc |

## 2. PR và commit

| Mục | Quy tắc |
|---|---|
| Phạm vi PR | Mỗi PR chỉ chứa file của task đó |
| Tiêu đề PR, commit | `type(scope): description`, chi tiết ở [coding-rules.md](coding-rules.md) mục 2 |
| Mô tả PR | Điền đủ mọi mục của `.github/PULL_REQUEST_TEMPLATE.md` |

## 3. Tài liệu

| Mục | Quy tắc |
|---|---|
| Ngôn ngữ | Tài liệu làm việc trong repo (`docs/`, trừ `README.md`) viết tiếng Việt. Mọi `README.md` và tài liệu nộp giảng viên viết tiếng Anh. Code và comment tiếng Anh ([coding-rules.md](coding-rules.md) mục 2) |
| Sơ đồ | Chỉ commit ảnh `.png` vào `docs/`, không commit file nguồn `.drawio` |
| Đặt tên | Theo [README.md](README.md); tài liệu trên Drive theo [drive-naming.md](drive-naming.md) |

## 4. Trạng thái Jira

| Trạng thái | Ý nghĩa | Ai chuyển vào |
|---|---|---|
| To Do | Chưa bắt đầu | PM khi tạo task |
| In Progress | Đang làm, hoặc đang sửa theo góp ý review | Người làm |
| In Review | Đã xong, chờ duyệt. Phải có **Evidence** và **Reviewer** | Người làm |
| Done | Đã duyệt; task có PR thì mọi PR đã merge | Xem mục 5.5 |
| Cancelled | Hủy, không làm nữa. Comment lý do trên task | PM |

## 5. Luồng một task

### 5.1. Bắt đầu

| Mục | Quy tắc |
|---|---|
| Nhận task | Chuyển **In Progress** khi bắt đầu làm, không để To Do trong lúc đang làm |
| Branch, PR | Theo mục 2 và [coding-rules.md](coding-rules.md). Mô tả mọi PR ghi Jira key (`SCRUM-XXX`) để bot và reviewer tìm được task |

### 5.2. Chuyển sang In Review

Chỉ chuyển khi đủ cả ba:

| Mục | Quy tắc |
|---|---|
| Evidence | Field **Evidence** trên Jira có bằng chứng đã xong: link **mọi** PR của task, link tài liệu (repo hoặc Drive), ảnh chụp hoặc kết quả test khi cần. Không có Evidence thì không chuyển In Review |
| Reviewer | Field **Reviewer** trên Jira là **một** người chịu trách nhiệm duyệt task. Chọn theo [module-owners.md](module-owners.md) hoặc theo phân công của PM |
| Reviewer trên GitHub | Reviewer của Jira phải được request review trên **mọi** PR của task. Có thể nhờ thêm người khác review code, nhưng người duyệt task vẫn là Reviewer trên Jira |

Khi task sang In Review, bot báo Reviewer trên Discord ([discord-notifications.md](discord-notifications.md)).

### 5.3. Review

| Kết quả | Reviewer làm | Người làm làm |
|---|---|---|
| Đạt, task có PR | **Approve mọi PR** của task trên GitHub. Approve PR là duyệt task | Merge (mục 5.4) |
| Đạt, task không có PR (tài liệu Drive, nghiên cứu…) | Comment `Duyệt` trên Jira và chuyển task sang **Done** | — |
| Chưa đạt | **Request changes** trên PR, hoặc comment trên Jira nếu task không có PR, ghi rõ cần sửa gì | Chuyển task về **In Progress**, sửa xong chuyển lại **In Review** (bot báo lại Reviewer) |

Reviewer duyệt trong vòng 1 ngày làm việc kể từ khi được báo. Không kịp thì báo PM để đổi Reviewer.

### 5.4. Merge PR

| Mục | Quy tắc |
|---|---|
| Điều kiện một PR "xanh" | Đã được Reviewer approve, check bắt buộc pass, nhánh đã cập nhật với `dev` (nếu GitHub báo *out-of-date* thì bấm **Update branch** hoặc `git merge origin/dev`) |
| Task có nhiều PR | Chỉ merge khi **tất cả** PR của task đều xanh. Một PR chưa xanh thì chưa merge PR nào của task, để `dev` không chứa task làm dở |
| Thứ tự | PR phụ thuộc nhau thì merge theo thứ tự phụ thuộc, ghi thứ tự trong mô tả PR |
| Không bỏ qua luật | Không dùng quyền admin để merge khi PR chưa xanh |

### 5.5. Done

| Loại task | Khi nào Done | Ai chuyển |
|---|---|---|
| Có PR | PR cuối cùng của task đã merge vào `dev` | Người làm, ngay sau khi merge |
| Không có PR | Reviewer duyệt trên Jira (mục 5.3) | Reviewer |

Task Done thì không mở lại; phát sinh việc mới thì tạo task mới và link tới task cũ.

## 6. Hạn (due date)

| Mục | Quy tắc |
|---|---|
| Có hạn | Mọi task có due date |
| Sắp trễ | Báo PM và dời due date **trước** khi hết hạn, comment lý do trên task |
| Nhắc hạn | Bot nhắc 8:30 mỗi ngày: task quá hạn (đỏ) và hết hạn hôm nay (vàng), ping người làm và PM. Task Done hoặc Cancelled không bị nhắc |

## 7. Việc còn mở

| Mục | Trạng thái |
|---|---|
| Field Evidence, Reviewer trên Jira | Chờ tạo field (Project settings → Work types) |
| Chặn chuyển In Review khi thiếu Evidence | Chờ có field; trước đó Reviewer tự kiểm tra |
| PR cuối merge thì task tự Done | Đang làm tay (mục 5.5); có thể tự động bằng bot sau |
