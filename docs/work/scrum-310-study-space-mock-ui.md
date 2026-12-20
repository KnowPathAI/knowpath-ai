# SCRUM-310 · Mock Study Space

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-310](https://bro73.atlassian.net/browse/SCRUM-310) |
| PR | [#37](https://github.com/KnowPathAI/knowpath-ai/pull/37) |
| Người làm docs | Phạm Đăng Khoa |
| Người review | Hải Đăng, Từ Phúc Nguyên |
| Version hiện tại | 3 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-20 | Phạm Đăng Khoa | Sáu màn hình mock và luồng mở khóa quiz |
| 2 | 2026-12-20 | Phạm Đăng Khoa | Bổ sung mastery và lịch sử trong phiên, kiểm tra form, nguồn và responsive 320 px |
| 3 | 2026-12-20 | Phạm Đăng Khoa | Ghi lệnh và kết quả kiểm tra lại, đồng bộ phạm vi nghiệm thu và reviewer trong description Jira |

## Task làm gì

Dựng sáu màn hình Study Space cho người học, theo UI kit S05. Chủ đề mẫu Machine Learning, quiz trắc nghiệm.

## Kết quả

[Luồng người dùng và phạm vi](../ui/study-space.md). Roadmap và Quiz dùng chung tiến độ. Flashcard có hàng đợi, Feynman có phản hồi mẫu dẫn nguồn, Learner Memory cho xem bằng chứng và chỉnh/xóa, Progress tổng hợp số liệu trong phiên.

Codex hỗ trợ viết code và tài liệu. Kết quả được đối chiếu design system, build, unit test và kiểm tra Playwright.

## Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi |
|---|---|---|---|
| Sáu màn hình | Chọn 2–4 màn hình | Người phụ trách chốt đủ sáu nhóm output Jira | Phạm vi UI lớn hơn mức tối thiểu nghiệm thu |
| React provider giữ trạng thái trong Study Space | Lưu localStorage | Theo cách mock cùng sprint, giữ phiên qua điều hướng | Reload hoặc rời Study Space sẽ reset |
| Phản hồi Feynman cố định có nhãn mẫu | Gọi model | Mock giao diện theo Sprint 0 | Chỉ bài mẫu có phản hồi |

Description Jira đã đồng bộ phạm vi sáu màn hình, ngưỡng mở khóa 80%, giới hạn bản mock và hai reviewer Hải Đăng, Từ Phúc Nguyên. Phạm vi được mở rộng để review đủ sáu nhóm output trong cùng luồng học.

## Kiểm tra đã chạy

Kiểm tra lại ngày 2026-12-20, chạy từ `apps/web` trừ các lệnh Git chạy ở gốc repo:

| Lệnh | Kết quả |
|---|---|
| `npm test` | 18 file, 60/60 unit test đạt |
| `npm run lint` | Đạt; 3 cảnh báo Fast Refresh ở auth context, button và StudySession |
| `npm run format:check` | Tất cả file khớp Prettier |
| `npm run test:ui -- tests/ui/study.spec.ts tests/ui/layout.spec.ts` | 35/35 đạt trên 5 viewport; web server tự chạy `npm run build` thành công, còn cảnh báo bundle vượt 500 kB |
| `git diff --check` | Đạt |
| `git fetch origin` và `git merge-base --is-ancestor origin/dev HEAD` | Nhánh chứa phiên bản `dev` mới nhất tại thời điểm bàn giao |

- Build TypeScript/Vite thành công. Vite cảnh báo bundle vượt 500 kB.
- 60 unit test hiện có đạt.
- Lint thành công, có cảnh báo Fast Refresh khi file export cả hook và component, tương tự auth context hiện có.
- 35/35 kiểm thử Playwright đạt trên năm kích thước 320, 390, 768, 1024 và 1366 px. Bao gồm bố cục các route toàn ứng dụng ở theme sáng/tối, sáu màn hình và trạng thái, quiz chưa đạt/đạt 80%, cập nhật mastery và lịch sử, flashcard, phản hồi mẫu, nguồn và sửa/xóa memory.
- Prettier và `git diff --check` đạt. Nhánh xuất phát từ `origin/dev`, đã fetch và đối chiếu trước bàn giao.
- Form sửa memory dùng React Hook Form và Zod, từ chối nội dung chỉ có khoảng trắng.
- Người phụ trách xác nhận đã kiểm tra thủ công sáu màn hình trước khi yêu cầu push và mở PR.
- Gitleaks 8.30.1 quét các file thay đổi của task và lịch sử HEAD: không phát hiện secret. Quét toàn bộ working directory có báo chuỗi API key demo trong KpaPage.tsx của UI kit hiện có, ngoài phạm vi task.

## PR

[PR #37](https://github.com/KnowPathAI/knowpath-ai/pull/37) vào `dev` chứa frontend, kiểm thử và hai tài liệu của SCRUM-310. Đã request Hải Đăng và Từ Phúc Nguyên review.

## Còn mở

- Nối API, chấm tự luận, AI Feynman và lịch FSRS khi triển khai tính năng sau LLD.
- Chờ reviewer duyệt PR và merge theo quy trình dự án.
