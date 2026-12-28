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
| 3 | 2026-12-21 | dangnh | Sửa review: pull MinIO từ GHCR theo digest, workflow publish và kiểm tra hai kiến trúc, source/license, restart và memlock; kiểm thử hồi quy, ghi rõ blocker package private |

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
| `.github/workflows/publish-minio.yml` | Publish amd64/arm64, quyền packages chỉ ở job publish, kiểm tra image đã publish; không sửa gate CI |
| `infra/test-compose.mjs` | Kiểm thử hợp đồng cấu hình bằng Docker Compose, dùng file mẫu độc lập với `.env` cá nhân |

Ngày 21/12: Compose mặc định không còn build MinIO, dùng image tổ chức GHCR ghim
release và digest. Dockerfile giữ nguồn tương ứng, LICENSE và nhãn OCI
`AGPL-3.0-or-later`; file đi kèm đọc được bằng user không phải root. Cả sáu service
dùng `restart: "no"`. README giải thích cách xử lý `memlock` trên rootless Linux,
quy trình publish/rebuild và điều kiện package Public. `.env.example` giải thích
quan hệ `POSTGRES_*` với biến `DB_*` của core. Đã đồng bộ nhánh với `dev`.

Ứng dụng vẫn chạy trên host theo HLD. Không thêm migration, model, bucket, index hay
queue nghiệp vụ. Quy trình dùng chung được ghi tại [infra/README.md](../../infra/README.md).
Codex hỗ trợ cấu hình, tài liệu và kiểm tra tự động; đã đối chiếu với convention,
cấu hình core, Compose validator, registry và kiểm tra đọc/ghi dữ liệu thực tế trên Docker.

## Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi |
|---|---|---|---|
| Tách hạ tầng trong `infra/`, ứng dụng chạy trên host | Container hóa cả ứng dụng | Khớp phạm vi Jira và HLD | `.env` của Compose không tự truyền sang shell chạy ứng dụng |
| Pull MinIO do tổ chức build từ source release có checksum, ghim digest | Mỗi thành viên tự compile hoặc dùng mirror khác | Loại bỏ compile Go khỏi startup; workflow và nguồn build kiểm tra được | Owner phải mở package Public; chưa nghiệm thu được pull ẩn danh khi package còn private |
| OpenSearch single-node, tắt security, chỉ publish localhost | Bật demo security/TLS | Giảm bước cấu hình local; không cần secret thật | Chỉ dành cho local; yellow vẫn hợp lệ khi replica không có node thứ hai |
| Ollama trong profile, không tải model tự động | Luôn khởi động và tải model | Nhóm không bị buộc tải model lớn; model chốt ở S10 | Healthy chỉ xác nhận server, chưa xác nhận khả năng inference |
| Named volume và hostname RabbitMQ ổn định | Bind mount dữ liệu vào repo | Tránh lệ thuộc đường dẫn/permission của host; giữ định danh node sau khi tạo lại | Muốn reset phải xóa volume, thao tác mất dữ liệu được ghi rõ trong README |
| Yêu cầu password từ `.env`, chỉ commit giá trị mẫu local | Hardcode password trong Compose | `.env` đã được ignore; phân biệt cấu hình máy với file chia sẻ | Thành viên mới phải copy `.env.example` trước |
| Timeout RabbitMQ 30 giây | Giữ 10 giây | Khi máy chạy đồng thời nhiều container, hai lệnh diagnostics có lần vượt 10 giây dù server đã boot | Cho phép healthcheck lâu hơn trước khi kết luận thất bại |

## Rủi ro và cách kiểm tra

Kết quả ngày 21/12/2026 sau khi sửa review:

| Kiểm tra | Kết quả |
|---|---|
| `node infra/test-compose.mjs` | Qua: 5/6 service theo profile, healthcheck/volume, loopback, restart no, MinIO không có build và có digest; override biến, từ chối ba password rỗng |
| `docker build --check infra/minio` | Qua, không cảnh báo |
| Build MinIO `linux/amd64` từ Dockerfile đã sửa | Qua; user minio đọc được LICENSE và archive, SHA-256 archive khớp `be6d0bd3696c3a13a35f02d3a0280b64319c67918b4501c5c3d87f96d000085c` |
| OCI labels và LICENSE của đúng release | Qua; source repo đúng, release đúng, AGPL-3.0-or-later khớp header upstream |
| Startup project riêng `scrum298-pr26-review21` | 6 service healthy trong 33,4 giây; dùng image MinIO build local và các image đã cache, không tính download/compile |
| Đọc/ghi PostgreSQL, Redis, OpenSearch, RabbitMQ, MinIO | Qua; durable queue/persistent message và bucket/object trả đúng dữ liệu |
| Ollama, HTTP/TCP, DNS nội bộ, sai quyền truy cập | Qua: `/api/tags`, 8 cổng host, service DNS; RabbitMQ/MinIO từ chối truy cập dữ liệu không xác thực |
| `down/up` giữ volume | Qua: 6 service healthy trong 27,4 giây; hàng/khóa/document/queue-message/object và marker volume Ollama còn nguyên |
| `down --volumes`, dựng lại | Qua: xóa đúng 6 volume test, 6 service healthy trong 32,7 giây; toàn bộ dữ liệu probe đã mất |
| Dọn kiểm thử | Đã xóa container/network/volume của project test; không sửa `.env` hoặc dữ liệu stack khác |
| `node --test .github/scripts/ci.test.mjs` | 22/22 qua; gate CI không đổi |
| `node infra/test-compose.mjs --runtime` | Qua; healthcheck trước khi broker chạy tạo cookie thuộc rabbitmq. Test thất bại trước sửa (owner root), qua sau sửa |
| [Publish MinIO, run 50811187725](https://github.com/KnowPathAI/knowpath-ai/actions/runs/50811187725) | Qua: authenticated pull, nhãn OCI, LICENSE/source đọc được, SHA-256 và HTTP readiness trên cả amd64/arm64; Compose đã ghim digest `aef633da7b6c7cbf431abbe2557d2373fe3bc8018072770af28585c3eca03eaa` |
| `docker --config .git/anonymous-docker compose --project-directory infra --env-file infra/.env.example pull minio` với config `{}` | Bị chặn: unauthorized, exit 18; anonymous GHCR token HTTP 401 |

Luồng runtime trên dùng override image local một cách tường minh, không đại diện
cho luồng mặc định tải GHCR. Chưa thể ghi thời gian startup mới có tính download
hay xác nhận tiêu chí người mới chạy dưới 15 phút. Package owner cần chuyển Public,
sau đó chạy lại pull ẩn danh và startup từ đúng digest trong Compose. Quyền package
không nằm trong token Git hiện tại.

Bước kiểm tra source readability đã phát hiện archive được `ADD` với mode 0600;
đã sửa `COPY --chmod=0644` cho archive và LICENSE, build lại và xác nhận bằng user
minio. Workflow kiểm tra cả hai kiến trúc để chặn tái phát.

Trong lượt hồi quy tiếp theo, RabbitMQ từng thoát với `.erlang.cookie: eacces`.
Đã tái hiện: gọi diagnostics bằng root khi broker chưa chạy tạo cookie owner root,
khiến broker user rabbitmq không đọc được. Healthcheck chuyển sang
`su-exec rabbitmq` cho cả hai lệnh; test `--runtime` dùng chính healthcheck render
từ Compose để xác nhận owner cookie, không đọc hay in nội dung cookie.

Các kết quả dưới đây là lịch sử nghiệm thu ngày 16/12 (version 2), trước khi chuyển
sang image dựng sẵn; thời gian 7 phút không dùng làm bằng chứng cho luồng GHCR mới.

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

- Owner chuyển package `ghcr.io/knowpathai/minio` sang Public, rồi kiểm tra pull ẩn danh, health và thời gian startup gồm tải image; hiện chưa đáp ứng hết mục 1 trong review.
- Cập nhật Evidence của SCRUM-298 và trạng thái Jira theo quy trình nhóm; không có thay đổi Jira trong lần kiểm thử này.
- Thời gian thành viên mới tự cài Docker/WSL chưa được đo; số đo hiện tại bắt đầu khi Docker Engine đã sẵn sàng.
- S03 thực hiện Flyway migration; S10 chọn và tải model Ollama. Bucket/index/queue được tạo cùng module sử dụng.
