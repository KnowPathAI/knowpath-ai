# SCRUM-300: CI cơ bản

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S06: CI — SCRUM-300](https://bro73.atlassian.net/browse/SCRUM-300) |
| PR | [#28](https://github.com/KnowPathAI/knowpath-ai/pull/28); [#29](https://github.com/KnowPathAI/knowpath-ai/pull/29) là PR thử lỗi, đã đóng không merge |
| Người làm docs | dangnh |
| Người review | Từ Phúc Nguyên (@donan2k5) |
| Version hiện tại | 3 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-16 | dangnh | CI cho ba service, gitleaks, gate bắt buộc, kiểm thử thành công và secret giả bị chặn |
| 2 | 2026-12-18 | dangnh | Sửa review #28: bỏ IT ở unit build, timeout changes 5 phút; kiểm chứng lớp IT cố ý lỗi trong bản sao tạm, làm rõ giới hạn nghiệm thu Failsafe |
| 3 | 2026-12-22 | Từ Phúc Nguyên | Bỏ trigger `push`: PR đã phải cập nhật theo nhánh đích trước khi merge nên không chạy lại sau merge |

## Mục tiêu

PR chỉ đạt required check khi format, lint, test, build và quét secret đều qua;
không thêm bước deploy. Giữ thời gian CI dưới 10 phút và kiểm chứng secret giả
được commit sẽ làm PR đỏ, không đủ điều kiện merge.

## Thay đổi

| File | Nội dung |
|---|---|
| `.github/workflows/ci.yml` | PR vào dev/main, lịch đêm trên dev và chạy thủ công (không chạy lại khi merge); ba service song song, cache, gitleaks, gate tổng hợp |
| `.github/workflows/pr-check.yml` | Bỏ placeholder chỉ in thông báo để tránh trùng context required check |
| `.github/scripts/ci-changes.mjs` | Chọn service theo Git diff; hỗ trợ xóa/rename, thay đổi chung chạy cả ba |
| `.github/scripts/check-ci.mjs` | Bắt buộc change detection/gitleaks thành công; kiểm tra kết quả success/skipped đúng service được chọn |
| `.github/scripts/ci.test.mjs` | 22 test cho chọn service, trigger, rename, delete, fail/cancel/skip và thiếu output |
| `.github/scripts/test-gitleaks.mjs` | Repo tạm sạch phải qua; commit rồi xóa token giả vẫn phải bị phát hiện; dọn repo tạm |
| `.gitleaksignore` | Ngoại lệ đúng fingerprint lịch sử của API key minh họa trong trang design từ PR #25; không bỏ quét file, rule hay lịch sử khác |
| `docs/ci.md`, `docs/rules/coding-rules.md`, các README | Hướng dẫn lâu dài, cập nhật trạng thái S06 và cách chạy local |

Đã đọc ruleset thực tế của `dev` và `main`: cả hai yêu cầu `up-to-date` từ GitHub
Actions, integration ID `15368`. Không cần thay đổi quyền quản trị hay ruleset;
workflow mới phát đúng context này và chỉ cho xanh khi các job áp dụng đã qua.
Giữ nguyên required review, strict freshness của dev, squash-only dev và merge-only main.

Codex hỗ trợ workflow, test và tài liệu; đã kiểm tra bằng actionlint, 22 test Node,
kiểm tra ứng dụng local và các lượt GitHub Actions có kết quả thành công/thất bại thực tế.

## Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi |
|---|---|---|---|
| Giữ context `up-to-date`, thay nội dung bằng gate thực | Tạo tên check mới rồi sửa branch protection | Ruleset hiện tại đã active và yêu cầu đúng GitHub Actions; không cần quyền admin hay giai đoạn chuyển cấu hình | Tên giữ tính tương thích; ý nghĩa mới cần ghi rõ trong [CI guide](../ci.md) |
| PR dev chỉ chạy service bị ảnh hưởng; thay đổi tooling chạy tất cả | Luôn chạy tất cả service | Khớp coding rules và giảm thời gian cho PR nhỏ | Cần test path detection, rename và delete |
| Gate `always()` kiểm tra kết quả rõ ràng | Chỉ depends-on rồi dựa vào skip mặc định của Actions | Check bắt buộc không được xanh khi dependency thất bại hoặc bị skip sai | Có thêm script và test gate |
| Gitleaks CLI pin version và SHA-256 | Gitleaks action cần cấu hình/license theo loại repo | Chạy được trên org repo mà không thêm secret/license; kiểm chứng cùng binary local và CI | Phải cập nhật version và checksum có chủ đích |
| Scan lịch sử tới HEAD, redact log | Chỉ scan working tree hoặc mọi remote branch | Phát hiện secret đã xóa, không để nhánh không liên quan làm lỗi PR sạch | Secret đã commit thật cần xử lý lịch sử, không chỉ xóa ở commit mới |
| Secret giả trong repo tạm và PR thử riêng | Commit secret giả vào nhánh giao hàng rồi xóa | Chứng minh hành vi thật mà không làm lịch sử nhánh chính của task bị lỗi vĩnh viễn | Có PR thử đã đóng; lịch sử synthetic vẫn được giữ trong bằng chứng GitHub |
| Failsafe cho main/nightly, pytest hiện có cho AI | Chưa chuẩn bị đường chạy tích hợp | Khớp hai tầng CI của S07 | Chưa có `*IT` trong core; chưa thể báo cáo test tích hợp nghiệp vụ đã qua |

## Rủi ro và cách kiểm tra

Xử lý review ngày 18/12:

- Unit build dùng `./mvnw --batch-mode --no-transfer-progress verify -DskipITs`:
  giữ Spotless, unit test và đóng gói JAR, không chạy IT. Bước Failsafe riêng giữ
  nguyên điều kiện PR main, push main, schedule dev hoặc manual. Push dev không chạy IT.
- Bản sao core tạm trong Docker Temurin Java 21, dùng source từ branch PR: thêm
  Failsafe 3.5.4 gắn cả hai goal vào lifecycle và lớp `ReviewSentinelIT` ném
  `AssertionError`. Sau `spotless:apply` cho fixture, chạy lệnh unit build ở trên:
  exit 0, 1 unit test qua, JAR tạo thành công, cả hai goal Failsafe báo `Tests are skipped`.
  Chạy `./mvnw --batch-mode --no-transfer-progress failsafe:integration-test failsafe:verify`
  trong cùng fixture: exit 1, đúng 1 IT thất bại với thông báo sentinel.
  Không commit fixture/POM thử, không sửa source ứng dụng thật.
- `node --test .github/scripts/ci.test.mjs`: 22/22 qua; actionlint 1.7.12: qua.
- [Lượt GitHub đầu sau sửa](https://github.com/KnowPathAI/knowpath-ai/actions/runs/50221450764):
  changes/web/ai qua, core và scan history lỗi nên gate đỏ. Scan local bản merge
  xác định đúng một finding mock ở commit `5fa1d3f`, trang design từ PR #25.
  Ngoại lệ chỉ khớp fingerprint commit/file/rule/line đó. Quét lại bản merge: sạch;
  test secret giả commit rồi xóa vẫn bị phát hiện. Core trên bản merge chạy cùng
  lệnh Maven trong Java 21 local: 1 unit test, Spotless và JAR build đều qua.
- [CI sau xử lý review tại `e9ba40b`](https://github.com/KnowPathAI/knowpath-ai/actions/runs/50221950196):
  cả 6 job changes/gitleaks/web/core/ai/up-to-date success. Bước core
  `Format, unit tests and package` success; `Integration tests on main and nightly dev`
  skipped đúng với PR vào dev. Kết hợp với sentinel local ở trên, đây là bằng
  chứng unit build không chạy IT kể cả khi Failsafe được gắn vào lifecycle.

Bước Failsafe của workflow **mới kiểm chứng local, chưa chạy trên GitHub** vì PR
này vào `dev`; POM hiện cũng chưa khai báo plugin. Không coi run PR xanh là bằng
chứng Failsafe hosted. Schedule chỉ checkout `dev`, không có nightly `main`.
Khi workflow lên default branch `main`, chạy thử `workflow_dispatch` và kiểm tra
log Failsafe; nếu có IT thì xác nhận chúng thực sự chạy.

| Kiểm tra đã chạy | Kết quả |
|---|---|
| `node --test .github/scripts/ci.test.mjs` | 22/22 qua; bao gồm docs-only, từng service, main/push/schedule/manual, rename/delete và gate từ chối fail/cancel/skip/thiếu output |
| `node .github/scripts/test-gitleaks.mjs <gitleaks>` | Qua: lịch sử sạch exit 0; token giả đã commit rồi xóa vẫn exit 1, rule `github-pat` |
| `gitleaks git . --redact --no-banner --log-opts=HEAD` | Lịch sử nhánh giao hàng sạch; không dùng allowlist để che lỗi |
| actionlint 1.7.12 trên `ci.yml` | Qua |
| Web: `npm ci`, format check, lint, test, build | Qua; 2/2 test. Oxlint có 2 warning fast refresh theo cấu hình có sẵn, exit code 0 |
| Core trên Java 21: `mvnw verify failsafe:integration-test failsafe:verify` | Qua: 1/1 unit test, Spotless và JAR build qua; Failsafe không có test để chạy |
| AI trên Python 3.12: Ruff, mypy, pytest, `python -m build` | Qua: mypy 14 source files, 2/2 test, tạo sdist và wheel; có warning deprecation dependency |
| [CI xanh của PR #28](https://github.com/KnowPathAI/knowpath-ai/actions/runs/49804360164) | 63 giây từ lúc run bắt đầu tới hoàn tất; changes/gitleaks/web/core/ai/up-to-date đều success |
| [CI đỏ của PR #29](https://github.com/KnowPathAI/knowpath-ai/actions/runs/49804571254) | 73 giây; ba service đều success, gitleaks failure ở bước scan history, up-to-date failure |
| Đọc active rules cho dev/main và check của PR #29 | Required context `up-to-date`, app ID `15368`; check thất bại và PR có `mergeable_state=blocked` |
| Dọn nghiệm thu âm | Đã đóng PR #29 không merge và xóa nhánh remote `dangnh/test-scrum-300-secret-detection` |

Các lỗi format/wrapper local ban đầu do CRLF trong working copy Windows đã được
chuẩn hóa LF để chạy container Linux. Không phát sinh thay đổi source ứng dụng
trong Git. Lượt Actions trên Ubuntu xác nhận formatter và build ở môi trường CI.
Không thử gọi API merge để kiểm tra PR đỏ; dùng required rule, kết quả check và trạng thái bị chặn làm bằng chứng.

## PR

- [#28 — feat(infra): enforce lint test build and secret CI](https://github.com/KnowPathAI/knowpath-ai/pull/28): nhánh `dangnh/feat-scrum-300-basic-ci` vào `dev`, đã request review `donan2k5`.
- [#29 — test(infra): prove synthetic secret blocks CI](https://github.com/KnowPathAI/knowpath-ai/pull/29): bằng chứng nghiệm thu lỗi của chính SCRUM-300; đã đóng không merge.

## Còn mở

- Reviewer duyệt và merge #28 theo quy trình nhóm; cập nhật Evidence/trạng thái Jira bằng các link trên.
- Schedule và manual trigger chỉ có hiệu lực khi workflow được đưa lên default branch `main` theo luồng chốt đợt.
- Chạy thử Failsafe trên GitHub sau khi workflow có ở `main`; hiện chỉ có bằng chứng local.
- Core chưa có `*IT`; bổ sung test tích hợp cùng các task nghiệp vụ, không coi Failsafe không có test là đã kiểm chứng migration/database.
