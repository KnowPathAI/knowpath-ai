# SCRUM-298: Docker Compose môi trường local

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S04: compose — SCRUM-298](https://bro73.atlassian.net/browse/SCRUM-298) |
| PR | [#26](https://github.com/KnowPathAI/knowpath-ai/pull/26) |
| Người làm docs | dangnh |
| Người review | Từ Phúc Nguyên (@donan2k5) |
| Version hiện tại | 3 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-16 | dangnh | Cấu hình local, hướng dẫn vận hành, kết quả kiểm tra và giới hạn nghiệm thu |
| 2 | 2026-12-16 | dangnh | Kiểm thử runtime khi Docker hoạt động; tăng timeout RabbitMQ, xác nhận health, kết nối, persistence và reset |
| 3 | 2026-12-18 | dangnh | Xử lý review: kéo MinIO dựng sẵn từ GHCR, workflow phát hành đa kiến trúc, source/license và OCI labels; tắt tự khởi động lại, giải thích biến DB và memlock |

## Mục tiêu

Dựng PostgreSQL, OpenSearch, Redis, RabbitMQ và MinIO bằng một lệnh cho cả nhóm;
Ollama chỉ chạy khi bật profile. Chuẩn bị hạ tầng cho migration S03 và Ollama S10.

## Thay đổi

| File | Nội dung |
|---|---|
| `infra/docker-compose.yml` | Năm service mặc định, profile `ollama`, healthcheck từng service, named volume, cổng localhost, image có phiên bản |
| `infra/.env.example` | Cổng, tài khoản mẫu chỉ dùng local; PostgreSQL khớp mặc định hiện tại của core |
| `infra/minio/Dockerfile` | Build MinIO từ source release chính thức có SHA-256; runtime có curl để kiểm tra readiness và chạy bằng user riêng |
| `.github/workflows/publish-minio.yml` | Dựng image amd64/arm64 và phát hành GHCR bằng GITHUB_TOKEN; chạy khi push đường dẫn liên quan, không đổi check up-to-date |
| `infra/README.md` | Điều kiện máy, lệnh chạy, cổng và tài khoản, kết nối ứng dụng, healthcheck, Ollama, dừng và reset |
| `README.md` | Mục Run locally (Chạy local), bỏ thông báo Compose chưa có |
| `services/core/README.md` | Trỏ tới PostgreSQL trong Compose, giải thích biến môi trường khi đổi cấu hình |

Ứng dụng vẫn chạy trên host theo HLD. Không thêm migration, model, bucket, index hay
queue nghiệp vụ. Quy trình dùng chung được ghi tại [infra/README.md](../../infra/README.md).
Codex hỗ trợ cấu hình, tài liệu và kiểm tra tự động; đã đối chiếu với convention,
cấu hình core, Compose validator, registry và kiểm tra đọc/ghi dữ liệu thực tế trên Docker.

## Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi |
|---|---|---|---|
| Tách hạ tầng trong `infra/`, ứng dụng chạy trên host | Container hóa cả ứng dụng | Khớp phạm vi Jira và HLD | `.env` của Compose không tự truyền sang shell chạy ứng dụng |
| Phát hành MinIO từ source release có checksum lên GHCR, Compose chỉ kéo image | Compile Go trên máy từng thành viên hoặc mirror bên thứ ba | Tránh compile ở lần chạy đầu, giữ nguồn dựng lại trong repo | Cần owner đổi package thành Public lần đầu; chỉ ghim digest và đo thời gian mới sau khi phát hành thành công |
| OpenSearch single-node, tắt security, chỉ publish localhost | Bật demo security/TLS | Giảm bước cấu hình local; không cần secret thật | Chỉ dành cho local; yellow vẫn hợp lệ khi replica không có node thứ hai |
| Ollama trong profile, không tải model tự động | Luôn khởi động và tải model | Nhóm không bị buộc tải model lớn; model chốt ở S10 | Healthy chỉ xác nhận server, chưa xác nhận khả năng inference |
| Named volume và hostname RabbitMQ ổn định | Bind mount dữ liệu vào repo | Tránh lệ thuộc đường dẫn/permission của host; giữ định danh node sau khi tạo lại | Muốn reset phải xóa volume, thao tác mất dữ liệu được ghi rõ trong README |
| Yêu cầu password từ `.env`, chỉ commit giá trị mẫu local | Hardcode password trong Compose | `.env` đã được ignore; phân biệt cấu hình máy với file chia sẻ | Thành viên mới phải copy `.env.example` trước |
| Timeout RabbitMQ 30 giây | Giữ 10 giây | Khi máy chạy đồng thời nhiều container, hai lệnh diagnostics có lần vượt 10 giây dù server đã boot | Cho phép healthcheck lâu hơn trước khi kết luận thất bại |

## Rủi ro và cách kiểm tra

Các kết quả runtime ngày 16/12 bên dưới thuộc cấu hình cũ tự build MinIO, không
chứng minh anonymous pull của image GHCR. Lần xử lý review ngày 18/12 đã kiểm tra
`config --quiet` cho cả mặc định và profile Ollama bằng `--env-file infra/.env.example`:
đều qua. Các commit chạy hook thật, không bỏ qua hook. File check `up-to-date`
không thay đổi. Giấy phép đối chiếu từ `LICENSE` và header `main.go` của đúng tag:
AGPL-3.0-or-later; image chứa source archive, LICENSE và OCI metadata.
Assertions Node.js trên config đã render: 5 service mặc định, 6 với Ollama; mọi
service có healthcheck, restart `no`, cổng loopback; MinIO không có `build` và dùng
đúng tag GHCR: qua. `docker build --check infra/minio`: qua, không có cảnh báo.
Check GitHub `PR check / up-to-date` tại commit `5567c1c`: success.

Workflow [Publish MinIO](https://github.com/KnowPathAI/knowpath-ai/actions/runs/50220324594)
đã success, dựng và push cả amd64/arm64 từ commit `ee8e918`. Kiểm tra ẩn danh sau
phát hành: GHCR token endpoint cho scope `repository:knowpathai/minio:pull` trả
HTTP 401. Package còn private; cần owner đổi Public. Check `up-to-date` tại commit
`ffd9335` cũng success.

Nghiệm thu GHCR còn chờ package Public: kéo image với Docker
config trống, chạy project riêng bằng `up -d --wait`, xác nhận MinIO healthy và đo
thời gian. Chưa có số đo mới; không dùng số đo compile cũ làm bằng chứng cho GHCR.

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
| Lần kiểm tra trước khi bật Docker | Bị chặn bởi `Virtual Machine Platform not enabled`; sau khi Engine khởi động xong đã chạy tiếp các kiểm tra bên dưới |
| `docker compose ... up -d --wait --wait-timeout 240` trên project `scrum298-retest` | Qua: 5 service healthy; build MinIO từ source thành công |
| `docker compose ... --profile ollama up -d --wait --wait-timeout 240` | Qua: 6 service healthy; timeout RabbitMQ đã áp dụng là 30 giây |
| Kết nối TCP từ host đến 7 cổng của stack mặc định | Qua; dùng cổng riêng để tránh stack khác đang chạy |
| PostgreSQL: `psql` qua TCP trong container, xác thực password, tạo bảng và insert | Qua: user `knowpath`, ghi/đọc giá trị mẫu thành công |
| Redis: `PING`, `SET`, `GET` | Qua: `PONG`, giữ đúng giá trị mẫu |
| OpenSearch: cluster health, tạo index/document, đọc document | Qua: cluster yellow hợp lệ cho single-node; document trả đúng dữ liệu |
| RabbitMQ: management login, tạo durable queue, publish persistent message, đọc với requeue | Qua; hostname và queue/message giữ được sau khi tạo lại container |
| MinIO: HTTP readiness, console, ký AWS SigV4 để tạo bucket và PUT/GET object | Qua; credentials mẫu có hiệu lực, object trả đúng nội dung |
| Sai credentials RabbitMQ / truy cập bucket MinIO không xác thực | Bị từ chối đúng với HTTP 401 / 403 |
| DNS nội bộ: từ MinIO gọi `http://opensearch:9200/_cluster/health` | Qua |
| Ollama: HTTP `/api/tags` | Qua khi chưa tải model; không chạy inference trong phạm vi S04 |
| `docker compose ... --profile ollama down`, rồi `up -d --wait --wait-timeout 180` | Qua: tạo lại toàn bộ container; dữ liệu ở cả 5 service và file đánh dấu volume Ollama vẫn tồn tại |
| `docker compose ... --profile ollama down --volumes --remove-orphans`, rồi dựng lại | Qua: 6 volume test bị xóa; cả 6 service healthy sau khi dựng lại; bảng/khóa/index/queue/bucket và file đánh dấu Ollama đều không còn |
| Dọn sau kiểm thử | Đã xóa container/network/volume của `scrum298-retest`; dừng container của lần thử cổng mặc định, giữ nguyên volume; stack khác tiếp tục chạy |
| Kiểm tra file thay đổi bằng Node.js | Qua: UTF-8 không BOM, LF, newline cuối file, 10 link nội bộ, đủ biến `.env.example`, không khớp mẫu private key/token phổ biến |

Máy kiểm thử: Windows/WSL 2, Docker 27.4.0, Compose 2.31.0, 12 CPU và khoảng 7,6 GiB
RAM cho Docker; đồng thời có stack khác chạy. Project riêng `scrum298-retest` dùng
các cổng PostgreSQL 25432, OpenSearch 29200, Redis 26379, RabbitMQ 25672/25673,
MinIO 29000/29001 và Ollama 21434. Không đổi `.env` của người dùng.
Lần gọi `up` với cổng mặc định gặp xung đột do stack khác chiếm cổng; kết quả healthy
được xác nhận trên cấu hình override cổng như README hướng dẫn.

Lệnh dựng stack mặc định bắt đầu lúc 19:42:21, xác nhận đủ 5 service healthy trước
19:49:35 ngày 16/12/2026 (giờ Việt Nam): khoảng 7 phút, gồm tải các image service và
compile MinIO; bước compile Go mất 160,4 giây. Docker đã cài sẵn, một số layer dùng
chung đã được cache. Đây là số đo trên máy này, chưa bao gồm thời gian thành viên mới
cài Docker/WSL hoặc tải model. Mọi lệnh xóa volume chỉ áp dụng project kiểm thử.

## PR

[#26 — feat(infra): add local Docker Compose environment](https://github.com/KnowPathAI/knowpath-ai/pull/26),
nhánh `dangnh/feat-scrum-298-local-compose` vào `dev`; đã request review từ `donan2k5`.
Các phần cấu hình, hướng dẫn và work-doc được commit riêng, body có `Refs: SCRUM-298`.

## Còn mở

- Owner đổi package `ghcr.io/knowpathai/minio` thành Public (workflow phát hành đã success), ghim digest, rồi kiểm tra anonymous pull và ghi thời gian mới ở README/work doc.
- Cập nhật mô tả PR: thay mô tả tự build bằng image GHCR, dùng link tuyệt đối `https://github.com/KnowPathAI/knowpath-ai/blob/dangnh/feat-scrum-298-local-compose/docs/work/scrum-298-local-compose.md`; cần kết nối GitHub để sửa body.
- Cập nhật Evidence của SCRUM-298 và trạng thái Jira theo quy trình nhóm; không có thay đổi Jira trong lần kiểm thử này.
- Thời gian thành viên mới tự cài Docker/WSL chưa được đo; số đo hiện tại bắt đầu khi Docker Engine đã sẵn sàng.
- S03 thực hiện Flyway migration; S10 chọn và tải model Ollama. Bucket/index/queue được tạo cùng module sử dụng.
