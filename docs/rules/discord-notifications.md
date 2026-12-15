# Thông báo Discord

| Thông tin | Nội dung |
|---|---|
| Người làm docs | Từ Phúc Nguyên |
| Version hiện tại | 5 |

| Version | Người làm docs | Thay đổi |
|---|---|---|
| 1 | Từ Phúc Nguyên | Bản đầu (tiếng Anh) |
| 2 | Từ Phúc Nguyên | Viết lại tiếng Việt; In Review chạy bằng GitHub Actions; nhắc hạn dạng khung màu và kế hoạch hôm nay; tổng kết 21:30; luật nhánh phải cập nhật |
| 3 | Từ Phúc Nguyên | Chuyển vào `docs/rules/`; `main` không còn bắt buộc cập nhật nhánh |
| 4 | Từ Phúc Nguyên | Ghi policy cho `pull_request_target`; lịch chạy lệch sang phút 33 |
| 5 | Từ Phúc Nguyên | Tách kênh: yêu cầu review sang kênh riêng, tin hằng ngày giữ kênh Bot Jira |

## 1. Khi nào bot báo

| Sự kiện | Kênh | Ping ai | Chạy ở |
|---|---|---|---|
| PR mở ở trạng thái ready, hoặc draft chuyển **Ready for review** | Captain Hook | Mọi reviewer được gán (gộp 1 tin) | `.github/workflows/discord-pr-review.yml` |
| Gán thêm reviewer sau đó | Captain Hook | Người vừa được gán | như trên |
| Review **Approved** / **Changes requested** | Captain Hook | Chủ PR, kèm link nhận xét | như trên |
| Task Jira chuyển sang **In Review** | Kênh review (webhook `DISCORD_WEBHOOK_JIRA_REVIEW`) | **Reviewer** của task (trống thì ping PM) | `.github/workflows/jira-in-review.yml`: chạy 5 phút/lần, hỏi Jira mỗi phút, mỗi lần chuyển trạng thái chỉ báo 1 lần |
| 8:30 mỗi ngày (chạy lúc 8:33) | Bot Jira | PM và mọi người có task trong tin | `.github/workflows/jira-overdue.yml` |
| 21:30 mỗi ngày: tổng kết (chạy lúc 21:33) | Bot Jira | Không ping (chỉ hiện tên) | `.github/workflows/jira-daily-summary.yml` |

Không báo: PR mới (chưa gán reviewer), PR draft, review chỉ comment, PR merge.

Tin 8:30 gồm 3 khung màu:

| Khung | Nội dung |
|---|---|
| 🔴 Quá hạn | Task chưa Done/Cancelled đã qua hạn, trễ lâu nhất lên đầu |
| 🟡 Hết hạn hôm nay | Task chưa Done/Cancelled có hạn hôm nay |
| 📋 Kế hoạch hôm nay | Từng thành viên và các task **In Progress** của họ; ai không có task In Progress thì ghi "⚠️ Đang không làm gì" để PM nhắc |

Tin 21:30 gom theo từng người: task chuyển sang **Done** và **In Review** trong ngày; ai không có tiến độ thì ghi "😴 Hôm nay chưa có task Done hay In Review".

Workflow chạy theo lịch (`jira-overdue`, `jira-in-review`, `jira-daily-summary`) chỉ chạy khi nằm trên nhánh mặc định `main`.
Lịch cố ý lệch vài phút (phút 33, và `2-57/5`) vì GitHub hay trễ hoặc bỏ lượt chạy ở phút :00 và :30.

Workflow `discord-pr-review.yml` dùng `pull_request_target`, mà GitHub chặn trigger này mặc định ở repo công khai. Đã có Actions policy "Allow pull_request_target for Discord PR review" (Settings → Actions → Policies) cho phép riêng workflow đó; xóa policy thì bot PR sẽ báo `startup_failure`.

## 2. Cấu hình (repo Settings → Secrets and variables → Actions)

| Loại | Tên | Nội dung |
|---|---|---|
| Secret | `DISCORD_WEBHOOK_PR` | Webhook kênh Captain Hook |
| Secret | `DISCORD_WEBHOOK_JIRA` | Webhook kênh Bot Jira: tin hằng ngày (nhắc hạn 8:30, tổng kết 21:30) |
| Secret | `DISCORD_WEBHOOK_JIRA_REVIEW` | Webhook kênh nhận yêu cầu review khi task sang In Review |
| Secret | `JIRA_EMAIL`, `JIRA_API_TOKEN` | Tài khoản Jira dùng để đọc task và ghi dấu "đã báo" |
| Variable | `DISCORD_USER_MAP` | `{"<github login>": "<discord user id>"}` |
| Variable | `DISCORD_USER_MAP_JIRA` | `{"<jira accountId>": "<discord user id>"}`; cũng là danh sách thành viên trong "Kế hoạch hôm nay" |
| Variable | `PM_DISCORD_ID` | Discord user ID của PM |

Thành viên mới: thêm vào cả hai bảng map. Lấy Discord ID: gõ `\@tên` trong kênh bất kỳ, copy dãy số.

Gửi thử tin 8:30 mà không ping ai: Actions → *Jira overdue reminder* → Run workflow → tick *sample*.

## 3. Luật nhánh

PR vào `dev` phải **cập nhật** với nhánh đích trước khi merge (check bắt buộc `up-to-date`, chế độ strict). `main` chỉ nhận merge commit từ `dev`, không bắt buộc cập nhật.
GitHub báo *This branch is out-of-date* thì bấm **Update branch**, hoặc chạy `git merge origin/dev` rồi push.
Quy trình Jira và PR đầy đủ ở [working-rules.md](working-rules.md).
