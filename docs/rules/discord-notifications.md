# Thông báo Discord

| Thông tin        | Nội dung       |
| ---------------- | -------------- |
| Người làm docs   | Từ Phúc Nguyên |
| Version hiện tại | 7              |

| Version | Người làm docs | Thay đổi                                                                                                                                       |
| ------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 1       | Từ Phúc Nguyên | Bản đầu (tiếng Anh)                                                                                                                            |
| 2       | Từ Phúc Nguyên | Viết lại tiếng Việt; In Review chạy bằng GitHub Actions; nhắc hạn dạng khung màu và kế hoạch hôm nay; tổng kết 21:30; luật nhánh phải cập nhật |
| 3       | Từ Phúc Nguyên | Chuyển vào `docs/rules/`; `main` không còn bắt buộc cập nhật nhánh                                                                             |
| 4       | Từ Phúc Nguyên | Ghi policy cho `pull_request_target`; lịch chạy lệch sang phút 33                                                                              |
| 5       | Từ Phúc Nguyên | Tách kênh: yêu cầu review sang kênh riêng, tin hằng ngày giữ kênh Bot Jira                                                                     |
| 6       | Từ Phúc Nguyên | Bỏ lịch `schedule` của GitHub; cron-job.org gọi `workflow_dispatch`; In Review hỏi Jira một lần mỗi lượt                                       |
| 7       | Từ Phúc Nguyên | Giờ tổng kết cuối ngày đổi từ 21:30 sang 22:50 (theo lịch trên cron-job.org)                                                                   |

## 1. Khi nào bot báo

| Sự kiện                                                          | Kênh                                                | Ping ai                                   | Chạy ở                                                                                                                                |
| ---------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| PR mở ở trạng thái ready, hoặc draft chuyển **Ready for review** | Captain Hook                                        | Mọi reviewer được gán (gộp 1 tin)         | `.github/workflows/discord-pr-review.yml`                                                                                             |
| Gán thêm reviewer sau đó                                         | Captain Hook                                        | Người vừa được gán                        | như trên                                                                                                                              |
| Review **Approved** / **Changes requested**                      | Captain Hook                                        | Chủ PR, kèm link nhận xét                 | như trên                                                                                                                              |
| Task Jira chuyển sang **In Review**                              | Kênh review (webhook `DISCORD_WEBHOOK_JIRA_REVIEW`) | **Reviewer** của task (trống thì ping PM) | `.github/workflows/jira-in-review.yml`: cron-job.org gọi mỗi 1 phút, mỗi lượt hỏi Jira 1 lần, mỗi lần chuyển trạng thái chỉ báo 1 lần |
| 8:30 mỗi ngày                                                    | Bot Jira                                            | PM và mọi người có task trong tin         | `.github/workflows/jira-overdue.yml`                                                                                                  |
| 22:50 mỗi ngày: tổng kết                                         | Bot Jira                                            | Không ping (chỉ hiện tên)                 | `.github/workflows/jira-daily-summary.yml`                                                                                            |

Không báo: PR mới (chưa gán reviewer), PR draft, review chỉ comment, PR merge.

Tin 8:30 gồm 3 khung màu:

| Khung               | Nội dung                                                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 🔴 Quá hạn          | Task chưa Done/Cancelled đã qua hạn, trễ lâu nhất lên đầu                                                                  |
| 🟡 Hết hạn hôm nay  | Task chưa Done/Cancelled có hạn hôm nay                                                                                    |
| 📋 Kế hoạch hôm nay | Từng thành viên và các task **In Progress** của họ; ai không có task In Progress thì ghi "⚠️ Đang không làm gì" để PM nhắc |

Tin 22:50 gom theo từng người: task chuyển sang **Done** và **In Review** trong ngày; ai không có tiến độ thì ghi "😴 Hôm nay chưa có task Done hay In Review".

Cả ba workflow Jira chạy bằng `workflow_dispatch`, được gọi từ **cron-job.org** (lịch `schedule` của GitHub không chạy được ở repo này). Mỗi job gọi `POST /repos/KnowPathAI/knowpath-ai/actions/workflows/<file>/dispatches` với body `{"ref":"main"}`, token fine-grained chỉ có quyền Actions: Read and write trên repo này (hết hạn sau 90 ngày, nhớ đổi). Lịch: In Review mỗi 1 phút; nhắc hạn 8:30; tổng kết 22:50 (múi giờ Asia/Ho_Chi_Minh).

Workflow `discord-pr-review.yml` dùng `pull_request_target`, mà GitHub chặn trigger này mặc định ở repo công khai. Đã có Actions policy "Allow pull_request_target for Discord PR review" (Settings → Actions → Policies) cho phép riêng workflow đó; xóa policy thì bot PR sẽ báo `startup_failure`.

## 2. Cấu hình (repo Settings → Secrets and variables → Actions)

| Loại     | Tên                            | Nội dung                                                                                           |
| -------- | ------------------------------ | -------------------------------------------------------------------------------------------------- |
| Secret   | `DISCORD_WEBHOOK_PR`           | Webhook kênh Captain Hook                                                                          |
| Secret   | `DISCORD_WEBHOOK_JIRA`         | Webhook kênh Bot Jira: tin hằng ngày (nhắc hạn 8:30, tổng kết 22:50)                               |
| Secret   | `DISCORD_WEBHOOK_JIRA_REVIEW`  | Webhook kênh nhận yêu cầu review khi task sang In Review                                           |
| Secret   | `JIRA_EMAIL`, `JIRA_API_TOKEN` | Tài khoản Jira dùng để đọc task và ghi dấu "đã báo"                                                |
| Variable | `DISCORD_USER_MAP`             | `{"<github login>": "<discord user id>"}`                                                          |
| Variable | `DISCORD_USER_MAP_JIRA`        | `{"<jira accountId>": "<discord user id>"}`; cũng là danh sách thành viên trong "Kế hoạch hôm nay" |
| Variable | `PM_DISCORD_ID`                | Discord user ID của PM                                                                             |

Thành viên mới: thêm vào cả hai bảng map. Lấy Discord ID: gõ `\@tên` trong kênh bất kỳ, copy dãy số.

Gửi thử tin 8:30 mà không ping ai: Actions → _Jira overdue reminder_ → Run workflow → tick _sample_.

## 3. Luật nhánh

PR vào `dev` phải **cập nhật** với nhánh đích trước khi merge (check bắt buộc `up-to-date`, chế độ strict). `main` chỉ nhận merge commit từ `dev`, không bắt buộc cập nhật.
GitHub báo _This branch is out-of-date_ thì bấm **Update branch**, hoặc chạy `git merge origin/dev` rồi push.
Quy trình Jira và PR đầy đủ ở [working-rules.md](working-rules.md).
