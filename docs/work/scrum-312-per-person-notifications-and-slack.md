# SCRUM-312: Thông báo theo từng người và Slack

| Thông tin        | Nội dung                                                |
| ---------------- | ------------------------------------------------------- |
| Task             | [SCRUM-312](https://bro73.atlassian.net/browse/SCRUM-312) |
| PR               | Ghi ở trường Evidence của task Jira                       |
| Người làm docs   | Từ Phúc Nguyên                                          |
| Người review     | Hải Đăng                                                |
| Version hiện tại | 1                                                       |

| Version | Ngày       | Người làm docs | Thay đổi |
| ------- | ---------- | -------------- | -------- |
| 1       | 2026-12-21 | Từ Phúc Nguyên | Bản đầu  |

## 1. Task làm gì

Đổi cách bot báo: mỗi người có kênh Discord riêng cho GitHub và cho Jira, tin chỉ vào kênh của người phải làm gì đó, thay vì bắn chung một kênh. Thêm Slack với hai kênh `#github` và `#jira`. Phần mô tả Jira ban đầu (Slack song song, map người sang Slack ID) đã đổi theo quyết định bên dưới.

## 2. Kết quả

| Sự kiện | Gửi tới |
| --- | --- |
| Được gán làm reviewer của PR | Kênh Discord GitHub của reviewer |
| PR được Approved hoặc Changes requested | Kênh Discord GitHub của chủ PR (kể cả PR đang conflict) |
| Task Jira vào In Review | Kênh Discord Jira của từng Reviewer; Slack `#jira` |
| Task Jira từ In Review về In Progress | Kênh Discord Jira của người làm |
| Task Jira Done | Slack `#jira`; kênh Discord Jira của người làm nếu Done đi từ In Review |
| PR mới | Slack `#github` |

Nhắc hạn 8:30 và tổng kết 22:50 giữ nguyên ở kênh chung. Người chưa có kênh riêng nhận tin ở kênh chung cũ. Chi tiết cấu hình và bảng đầy đủ ở [discord-notifications.md](../rules/discord-notifications.md).

Phần sửa lỗi mục 1 của Jira đã xong: gán nhiều reviewer (mỗi người một tin trong kênh riêng nên không còn cần gom) và báo kết quả review cho PR conflict (`pr-conflict-review-poll.mjs`, chạy chung lượt với In Review).

AI hỗ trợ: Claude Code viết script, test và bản nháp doc; người làm chốt luật gửi tin và tạo kênh, webhook.

## 3. Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi |
| --- | --- | --- | --- |
| Hai kênh Discord riêng cho mỗi người (GitHub, Jira), Nguyên và Minh ở mọi kênh | Một kênh chung có ping | Mỗi người chỉ thấy việc của mình, hai người quản lý vẫn xem được tất cả | 10 webhook phải quản lý trong một secret `DISCORD_WEBHOOKS` |
| Slack chỉ báo PR mới và task vào In Review, Done, không ping | Slack song song đầy đủ với ping | Theo yêu cầu của người làm; chưa có map người sang Slack ID | Slack không nhắc đúng người |
| Người chưa có kênh riêng rơi về kênh chung cũ | Bỏ qua tin | Không mất tin khi thêm thành viên mới | Giữ lại các webhook chung cũ |
| Bỏ gom reviewer (`batchedReviewers`) | Giữ gom và chờ 8 giây | Mỗi reviewer có tin riêng nên không cần gom, đỡ một lần gọi API và chờ | Không còn một tin chung ghi tất cả reviewer |
| Tên người thật trong tin Slack lấy từ biến `PERSON_NAME_MAP` | Hiện login GitHub | Dễ đọc hơn với cả nhóm | Thêm thành viên phải cập nhật biến |

## 4. Kiểm tra đã chạy

| Lệnh | Kết quả |
| --- | --- |
| `node --test .github/scripts/*.test.mjs` | 38 test qua. Chạy script thật với server giả đóng vai Discord, Slack và Jira: đúng kênh, đúng người, không gửi trùng |

Chưa kiểm tra: gửi tin thật qua workflow trên GitHub Actions. Sau khi merge vào `dev`, tin PR chạy ngay; script Jira chạy từ `main` (cron-job.org gọi với `ref: main`) nên chỉ có hiệu lực sau khi `dev` được đưa vào `main`.

## 5. PR

Link PR nằm ở trường Evidence của task Jira.

## 6. Còn mở

| Việc | Điều kiện |
| --- | --- |
| Bot chỉ đọc đúng một task Jira từ dòng `Jira: SCRUM-xxx` trong mẫu PR | Việc riêng, chưa làm |
| Tìm nguyên nhân delay khi review task | Cần một ví dụ cụ thể (task, giờ chuyển, giờ báo) |
| Tự chuyển Done khi PR merge; một thread cho mỗi PR | Chưa quyết định làm |
| Đổi các webhook đã dán vào chat | Sau khi chạy ổn |
| Đưa `dev` vào `main` để script Jira có hiệu lực | Khi phát hành |
