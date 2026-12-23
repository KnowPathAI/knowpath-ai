# KnowPath AI · Sprint 1 — Phân tích module và nghiên cứu giải pháp

[Epic SCRUM-313](https://bro73.atlassian.net/browse/SCRUM-313) · 23/12/2026 – 06/01/2027 (2 tuần).

Tuần 1 dành cho 11 task tài liệu Markdown, hạn gửi review chậm nhất 30/12/2026. Không yêu cầu code, prototype, benchmark thực tế hay xuất Word. Mục tiêu là xác định dữ liệu trao đổi giữa 15 module và giải thích được lựa chọn kỹ thuật trước khi thiết kế chi tiết.

Tuần 2 kết thúc ngày 06/01/2027. Các task bổ sung sẽ được chốt sau.

## Phân công tuần 1

Mỗi người duy trì một file, hai task dùng hai phần riêng. Bấm mã Jira để đọc yêu cầu, bấm tên phần để mở mẫu. Hạn trong bảng là hạn cuối gửi review. Chuẩn bị phần A trước buổi đối chiếu phụ thuộc ngày 29/12 để kịp hoàn thiện cả hai phần vào 30/12. Cuối sprint nhóm bảo vệ kết quả.

| Mã | Bàn giao | Người viết | Reviewer | Gửi review |
|---|---|---|---|---|
| [S1.01 · SCRUM-314](https://bro73.atlassian.net/browse/SCRUM-314) | [Mẫu chung](00-mau.md) | Minh | Nguyên | 24/12 |
| [S1.02 · SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315) | [Phân tích · Nguồn tài liệu và truy xuất](01-minh.md#phần-a--phân-tích-module) | Minh | Nguyên | 30/12 |
| [S1.03 · SCRUM-316](https://bro73.atlassian.net/browse/SCRUM-316) | [Nghiên cứu · Nguồn tài liệu và truy xuất](01-minh.md#phần-b--nghiên-cứu-và-đề-xuất) | Minh | Hải Đăng | 30/12 |
| [S1.04 · SCRUM-317](https://bro73.atlassian.net/browse/SCRUM-317) | [Phân tích · Hỏi đáp và nền tảng AI](02-nguyen.md#phần-a--phân-tích-module) | Nguyên | Minh | 30/12 |
| [S1.05 · SCRUM-318](https://bro73.atlassian.net/browse/SCRUM-318) | [Nghiên cứu · Hỏi đáp và nền tảng AI](02-nguyen.md#phần-b--nghiên-cứu-và-đề-xuất) | Nguyên | Khoa | 30/12 |
| [S1.06 · SCRUM-319](https://bro73.atlassian.net/browse/SCRUM-319) | [Phân tích · Wiki và đồ thị tri thức](03-hai-dang.md#phần-a--phân-tích-module) | Hải Đăng | Minh | 30/12 |
| [S1.07 · SCRUM-320](https://bro73.atlassian.net/browse/SCRUM-320) | [Nghiên cứu · Wiki và đồ thị tri thức](03-hai-dang.md#phần-b--nghiên-cứu-và-đề-xuất) | Hải Đăng | Nguyên | 30/12 |
| [S1.08 · SCRUM-321](https://bro73.atlassian.net/browse/SCRUM-321) | [Phân tích · Học tập thích ứng và hồ sơ người học](04-khoa.md#phần-a--phân-tích-module) | Khoa | Nguyên | 30/12 |
| [S1.09 · SCRUM-322](https://bro73.atlassian.net/browse/SCRUM-322) | [Nghiên cứu · Học tập thích ứng và hồ sơ người học](04-khoa.md#phần-b--nghiên-cứu-và-đề-xuất) | Khoa | Tuấn | 30/12 |
| [S1.10 · SCRUM-323](https://bro73.atlassian.net/browse/SCRUM-323) | [Phân tích · Tài khoản, workspace và tạo nội dung](05-tuan.md#phần-a--phân-tích-module) | Tuấn | Minh | 30/12 |
| [S1.11 · SCRUM-324](https://bro73.atlassian.net/browse/SCRUM-324) | [Nghiên cứu · Tài khoản, workspace và tạo nội dung](05-tuan.md#phần-b--nghiên-cứu-và-đề-xuất) | Tuấn | Hải Đăng | 30/12 |

## Điều kiện nghiệm thu

- **[S1.01 · SCRUM-314](https://bro73.atlassian.net/browse/SCRUM-314)** — Có mẫu cho cả hai phần, thống nhất cách mô tả đầu vào, đầu ra và tiêu chí so sánh.
- **Phần A** — Bao phủ chức năng được giao. Mỗi luồng có bên cung cấp, dữ liệu mẫu, bên sử dụng, điều kiện quyền, ca lỗi và phụ thuộc. Ngày 29/12 đối chiếu với người phụ trách module liên quan.
- **Phần B** — Dựa trên phần A, giải thích công nghệ và thuật toán, so sánh ít nhất hai lựa chọn cho mỗi quyết định chính theo cùng tiêu chí. Nêu đề xuất, đánh đổi, cách đánh giá và nguồn tham khảo.
- **Review** — Tạo nhánh từ `dev` sau khi mẫu được merge. Mỗi task có PR tài liệu và work doc riêng. Điền link PR và phần tài liệu vào Evidence, yêu cầu đúng reviewer trên GitHub rồi chuyển In Review. Reviewer phản hồi trong một ngày làm việc.

## Minh chứng và bảo vệ

Dùng [phiếu chấm trong mẫu](00-mau.md#phiếu-chấm) và điền kết quả vào file cá nhân. Tuần 1 gồm 11 task, trong đó có một mẫu chung và 10 task cá nhân. Phần A nộp sơ đồ và bảng phụ thuộc, phần B nộp mô phỏng thủ công và nguồn tham khảo. Có thể gửi review bản viết trước buổi bảo vệ.

Dành 75 phút cho 5 người vào cuối sprint. Mỗi người có 5 phút trình bày, 5 phút mô phỏng và 5 phút phản biện. Reviewer A ghi nhận xét trên PR phần A. Reviewer B là người duy nhất chấm toàn bộ 100 điểm, ghi câu hỏi thực tế, điểm và kết luận vào file cá nhân theo phiếu chung. Cập nhật Evidence của task phần B sau buổi bảo vệ. Chỉ nghiệm thu phần nghiên cứu khi đạt ít nhất 80/100 và giải thích được nguyên lý cốt lõi.

## Tài liệu đối chiếu

[Chủ module](https://github.com/KnowPathAI/knowpath-ai/blob/dev/docs/rules/module-owners.md) · [HLD](https://github.com/KnowPathAI/knowpath-ai/blob/dev/docs/hld.md) · [Database](https://github.com/KnowPathAI/knowpath-ai/blob/dev/docs/db/design.md) · [Quy trình](https://github.com/KnowPathAI/knowpath-ai/blob/dev/docs/rules/working-rules.md)

Các báo cáo này là đầu vào cho LLD. Theo dõi riêng [SCRUM-302](https://bro73.atlassian.net/browse/SCRUM-302) để tránh tính trùng phần thiết kế chi tiết.
