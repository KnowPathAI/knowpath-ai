# SCRUM-298: Docker Compose môi trường local

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S04: compose — SCRUM-298](https://bro73.atlassian.net/browse/SCRUM-298) |
| PR | [#26](https://github.com/KnowPathAI/knowpath-ai/pull/26) |
| Người làm docs | dangnh |
| Người review | Từ Phúc Nguyên (@donan2k5) |
| Version hiện tại | 1 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-16 | dangnh | Cấu hình local, hướng dẫn vận hành, kết quả kiểm tra và giới hạn nghiệm thu |

## Mục tiêu

Dựng PostgreSQL, OpenSearch, Redis, RabbitMQ và MinIO bằng một lệnh cho cả nhóm;
Ollama chỉ chạy khi bật profile. Chuẩn bị hạ tầng cho migration S03 và Ollama S10.

## Thay đổi

| File | Nội dung |
|---|---|
| `infra/docker-compose.yml` | Năm service mặc định, profile `ollama`, healthcheck từng service, named volume, cổng localhost, image có phiên bản |
| `infra/.env.example` | Cổng, tài khoản mẫu chỉ dùng local; PostgreSQL khớp mặc định hiện tại của core |
| `infra/minio/Dockerfile` | Build MinIO từ source release chính thức có SHA-256; runtime có curl để kiểm tra readiness và chạy bằng user riêng |
| `infra/README.md` | Điều kiện máy, lệnh chạy, cổng và tài khoản, kết nối ứng dụng, healthcheck, Ollama, dừng và reset |
| `README.md` | Mục Run locally (Chạy local), bỏ thông báo Compose chưa có |
| `services/core/README.md` | Trỏ tới PostgreSQL trong Compose, giải thích biến môi trường khi đổi cấu hình |

Ứng dụng vẫn chạy trên host theo HLD. Không thêm migration, model, bucket, index hay
queue nghiệp vụ. Quy trình dùng chung được ghi tại [infra/README.md](../../infra/README.md).
Codex hỗ trợ cấu hình, tài liệu và kiểm tra tự động; đã đối chiếu với convention,
cấu hình core, Compose validator và registry, còn kiểm tra runtime do người làm chạy sau khi bật Docker.

## Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi |
|---|---|---|---|
| Tách hạ tầng trong `infra/`, ứng dụng chạy trên host | Container hóa cả ứng dụng | Khớp phạm vi Jira và HLD | `.env` của Compose không tự truyền sang shell chạy ứng dụng |
| Build MinIO chính thức từ source release có checksum | Image upstream hoặc mirror bên thứ ba | Kiểm tra thực tế Docker Hub và Quay đều trả 401 cho image MinIO; không yêu cầu tài khoản mới hay tin mirror lạ | Lần đầu phải compile Go, cần mạng và CPU; chưa đo được mục tiêu 15 phút |
| OpenSearch single-node, tắt security, chỉ publish localhost | Bật demo security/TLS | Giảm bước cấu hình local; không cần secret thật | Chỉ dành cho local; yellow vẫn hợp lệ khi replica không có node thứ hai |
| Ollama trong profile, không tải model tự động | Luôn khởi động và tải model | Nhóm không bị buộc tải model lớn; model chốt ở S10 | Healthy chỉ xác nhận server, chưa xác nhận khả năng inference |
| Named volume và hostname RabbitMQ ổn định | Bind mount dữ liệu vào repo | Tránh lệ thuộc đường dẫn/permission của host; giữ định danh node sau khi tạo lại | Muốn reset phải xóa volume, thao tác mất dữ liệu được ghi rõ trong README |
| Yêu cầu password từ `.env`, chỉ commit giá trị mẫu local | Hardcode password trong Compose | `.env` đã được ignore; phân biệt cấu hình máy với file chia sẻ | Thành viên mới phải copy `.env.example` trước |

## Rủi ro và cách kiểm tra

| Kiểm tra đã chạy | Kết quả |
|---|---|
| `docker compose --project-directory infra config --quiet` | Qua |
| `docker compose --project-directory infra --profile ollama config --quiet` | Qua |
| Assertions trên `config --format json` và `config --services` bằng Node.js | Qua: 5 service mặc định, 6 khi bật profile, đủ healthcheck/volume, cổng loopback, không dùng latest |
| Override `POSTGRES_PORT`, `DB_USERNAME`, `DB_PASSWORD` khi render config | Qua, giá trị được truyền đúng |
| Render với `DB_PASSWORD` rỗng | Bị từ chối đúng yêu cầu |
| `git check-ignore infra/.env`; `git ls-files -- 'infra/.env*'` | `.env` bị ignore; chỉ `.env.example` được track |
| `git diff --check origin/dev`; Git hooks khi commit | Qua; commit-msg đúng chuẩn, không có source ứng dụng cần lint |
| HTTP manifest registry cho PostgreSQL, OpenSearch, Redis, RabbitMQ, Ollama | HTTP 200 cho cả 5 tag |
| Tải archive MinIO release, tính SHA-256 bằng Node.js | Khớp checksum trong Dockerfile |
| Docker Desktop / `docker compose --project-directory infra up -d --wait --wait-timeout 180` | Chưa chạy được container: log backend báo `Virtual Machine Platform not enabled`; đã dừng lệnh chờ Engine |

Chưa khẳng định build MinIO thành công, mọi container healthy, dữ liệu tồn tại sau restart,
reset thành công hay onboarding dưới 15 phút. Sau khi bật Docker, chạy các bước ở mục
How to test của PR; chỉ đánh dấu các tiêu chí này khi có kết quả thật. Không đổi trạng thái
Jira sang In Review khi chưa đủ bằng chứng nghiệm thu.

## PR

[#26 — feat(infra): add local Docker Compose environment](https://github.com/KnowPathAI/knowpath-ai/pull/26),
nhánh `dangnh/feat-scrum-298-local-compose` vào `dev`; đã request review từ `donan2k5`.
Các phần cấu hình, hướng dẫn và work-doc được commit riêng, body có `Refs: SCRUM-298`.

## Còn mở

- Khi Docker Engine hoạt động: build MinIO, chạy cả hai chế độ, xác nhận 5/6 service healthy;
  kiểm tra đăng nhập console, persistence, reset trên dữ liệu thử và đo thời gian onboarding.
- Khi đủ bằng chứng: cập nhật checklist PR, Evidence của SCRUM-298 và trạng thái Jira theo quy trình nhóm.
- S03 thực hiện Flyway migration; S10 chọn và tải model Ollama. Bucket/index/queue được tạo cùng module sử dụng.
