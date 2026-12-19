# CI và điều kiện merge

Workflow: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml).
Quy tắc code: [coding-rules.md](rules/coding-rules.md).

## Khi nào chạy

| Sự kiện | Phạm vi |
|---|---|
| PR vào `dev` | Format, lint, unit test và build service có file thay đổi; gitleaks luôn chạy |
| PR vào `main` | Kiểm tra cả ba service, chạy thêm Failsafe cho test tích hợp core |
| Push vào `dev` hoặc `main` | Kiểm tra cả ba service; `main` chạy thêm Failsafe |
| Hằng đêm lúc 18:00 UTC (01:00 Việt Nam ngày kế tiếp) | Checkout `dev`, kiểm tra cả ba service và Failsafe |
| Chạy thủ công | Kiểm tra cả ba service và Failsafe trên ref được chọn |

Workflow phải có trên default branch `main` thì GitHub mới nhận lịch và nút chạy
thủ công. Lịch đêm có hiệu lực sau khi thay đổi được đưa từ `dev` lên `main`.
Hiện core chưa có test `*IT`; Failsafe báo không có test cho tới khi module thêm chúng.
`pom.xml` hiện chưa khai báo plugin Failsafe; bước gọi trực tiếp hai goal mới được
kiểm chứng local, chưa chạy trên GitHub trong PR vào `dev`. Cần chạy thử
`workflow_dispatch` khi workflow có trên `main`, rồi xác nhận log Failsafe trước
khi coi đường chạy tích hợp trên GitHub đã được nghiệm thu.
AI chạy toàn bộ pytest hiện có; các test chạm dịch vụ ngoài phải dùng fake/container theo coding rules.

PR chỉ sửa docs vẫn chạy test logic CI, gitleaks và check tổng hợp. Thay đổi trong
`.github/`, `scripts/`, tooling gốc hoặc coding rules chạy lại cả ba service.
Rename giữa service kiểm tra cả đường dẫn cũ và mới; file bị xóa vẫn kích hoạt service sở hữu.
Không dùng path filter cấp workflow, tránh required check bị treo vì workflow không được chạy.

## Các bước kiểm tra

| Job | Runtime | Lệnh chính |
|---|---|---|
| `changes` | Node có sẵn trên runner | 22 test logic CI; tính service cần chạy từ Git diff |
| `web` | Node 22 | `npm ci`, `npm run format:check`, `npm run lint`, `npm test`, `npm run build` |
| `core` | Temurin Java 21 | `./mvnw --batch-mode --no-transfer-progress verify -DskipITs`; Failsafe chạy riêng ở các sự kiện bên trên |
| `ai` | Python 3.12 | Cài `.[dev]` và `build`; Ruff format/check, `mypy app`, `pytest`, `python -m build` |
| `gitleaks` | Gitleaks 8.30.1 | Kiểm tra checksum binary, tự kiểm tra secret giả, quét lịch sử Git tới `HEAD` |
| `up-to-date` | Node có sẵn trên runner | Chỉ thành công khi mọi kiểm tra áp dụng đã qua |

Ba job ứng dụng chạy song song, cache npm/Maven/pip để giảm thời gian cài dependency.
Lượt build core luôn bỏ qua Failsafe bằng `-DskipITs`, kể cả khi POM sau này gắn
plugin vào lifecycle `verify`; vẫn chạy Spotless, Surefire unit test và đóng gói JAR.
Bước tích hợp riêng không truyền `skipITs`, chỉ chạy cho main, nightly dev và manual.
Timeout: `changes` 5 phút, mỗi ứng dụng 8 phút, gitleaks 3 phút, gate 1 phút.
Mục tiêu dưới 10 phút thực thi một lượt, không tính thời gian chờ runner.
Push mới vào cùng PR hủy lượt cũ; lượt push trên nhánh được bảo vệ không tự hủy nhau.
Actions được pin bằng commit SHA, checkout không giữ credential và workflow chỉ có quyền đọc source.
Không có bước deploy.

## Branch protection

Cả ruleset `protect-dev` và `main-merge-commit-only` đã yêu cầu context
`up-to-date` từ GitHub Actions (integration ID `15368`). Giữ nguyên context này
để chuyển từ check placeholder sang gate thực mà không gián đoạn cấu hình bảo vệ.
File `pr-check.yml` cũ được bỏ để không có hai workflow cùng phát một context.

Gate luôn chạy kể cả khi dependency thất bại hoặc bị skip. Change detection và
gitleaks phải thành công; service được chọn phải thành công, service không được
chọn phải có kết quả `skipped`. Thất bại, hủy, skip sai hoặc thiếu output đều làm
gate đỏ, nên không đáp ứng required status check để merge.

Giữ nguyên các ràng buộc review và merge: `dev` yêu cầu nhánh cập nhật, chỉ squash;
`main` chỉ merge commit. Không bỏ qua protection để merge PR đỏ.
PR cũ cần cập nhật/re-run để dùng workflow mới sau khi nó vào `dev`.

## Kiểm tra tại máy dev

Chạy các lệnh ứng dụng trong đúng thư mục service tương ứng ở bảng trên.
Trong `services/ai`, cài bằng `python -m pip install -e ".[dev]" build`.
Nếu test local trong Linux container bind mount từ Windows, bảo đảm working copy
dùng LF theo `.gitattributes`; CRLF có thể làm wrapper hoặc format check thất bại.

Tại gốc repo, dùng Node 22+ và Gitleaks 8.30.1:

```bash
node --test .github/scripts/ci.test.mjs
node .github/scripts/test-gitleaks.mjs /path/to/gitleaks
gitleaks git . --redact --no-banner --log-opts=HEAD
```

Test scanner tạo repo tạm, kiểm tra lịch sử sạch có exit code 0, commit token giả
được sinh ngẫu nhiên rồi xóa file, và xác nhận scanner vẫn trả exit code 1 với rule
`github-pat`. Repo tạm được dọn sau test; không đưa token giả vào lịch sử nhánh làm việc.

Gitleaks quét toàn bộ commit có thể đi tới từ `HEAD`, kể cả secret đã bị xóa ở commit
sau; không quét các nhánh remote không liên quan. Log được redact. Không thêm allowlist
rộng để làm xanh CI. Nếu là secret thật, thu hồi/đổi credential trước và xử lý lịch sử
theo quyết định của người quản trị; xóa dòng ở commit mới không đủ làm lịch sử sạch.
