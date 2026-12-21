# SCRUM-303: Quy trình làm việc với AI cho cả nhóm

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S09: AI agent] Quy trình làm việc với AI cho cả nhóm (hướng dẫn, spec, skill) — https://bro73.atlassian.net/browse/SCRUM-303 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Phạm Đăng Khoa, Nguyễn Hữu Minh Tuấn |
| Version hiện tại | 1.3 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1.0 | 2026-12-18 | Từ Phúc Nguyên | Bản đầu |
| 1.1 | 2026-12-18 | Từ Phúc Nguyên | `modules/` đổi thành `specs/` ; work doc gọn, bỏ link PR; task nhiều PR tách subtask; thêm skill `review-task` |
| 1.2 | 2026-12-21 | Từ Phúc Nguyên | Sửa theo review PR #34 |
| 1.3 | 2026-12-21 | Từ Phúc Nguyên | Sửa theo review của Khoa: hook chuẩn hóa đường dẫn, số test và phần đã kiểm chứng ghi lại theo lần chạy thật, thêm hướng dẫn tiêu chí nghiệm thu, báo lệch spec và quy trình gọn |

## 1. Mục tiêu

Cả nhóm làm việc với AI theo cùng một quy trình: spec của task được ghi lại thay vì chỉ nằm trong cuộc chat, agent hỏi trước khi code
và tự báo kết quả cùng chỗ lệch so với spec, reviewer có tài liệu để đối chiếu. Task ban đầu chỉ ghi "CLAUDE.md, skills, hook"; phạm vi
được mở rộng sau khi chốt cách nhóm thực sự làm việc (PM tách task, mỗi người tự brainstorm spec của module mình, agent hỏi rồi code,
người kiểm tra và lặp, rồi review).

## 2. Thay đổi

| Thay đổi | Nội dung |
|---|---|
| `AGENTS.md`, `CLAUDE.md` | `AGENTS.md` ở gốc: nguyên tắc làm việc, bước sau khi người xác nhận xong, luật cứng, bản đồ repo và lệnh kiểm tra. `CLAUDE.md` chỉ nạp `AGENTS.md`. `.gitignore` bỏ `/CLAUDE.md`, thêm `/CLAUDE.local.md` và `/.claude/settings.local.json` |
| `docs/rules/ai-workflow.md` | Hướng dẫn chi tiết cho mọi thành viên (tiếng Việt) |
| `docs/specs/` | README, hai mẫu (`template-module.md`, `template-task-spec.md`); mỗi module một thư mục chứa module doc và spec từng task |
| `docs/rules/module-owners.md` | Thêm bảng 15 module và chủ module |
| `.agents/skills/`, `.claude/skills/` | Skill `spec-interview` (hỏi trước khi code), `review-task` (hỗ trợ reviewer) và `encode-invariant` (biến luật đã chốt thành kiểm tra tự động); `.claude/skills/` chỉ trỏ về bản gốc |
| `scripts/claude-hooks.mjs`, `.claude/settings.json` | Hook chặn agent sửa `.env` và file khóa, cho phép `.env.example`; kèm test |
| `.github/PULL_REQUEST_TEMPLATE.md` | Khai báo AI dùng chung cho mọi công cụ, ô "đã đọc lại phần AI sinh", mục Verification, link spec |
| `README.md`, `docs/README.md` | Phần "Working with AI" và mục lục |

## 3. Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi |
|---|---|---|---|
| Một nguồn `AGENTS.md`, `CLAUDE.md` chỉ nạp nó | Hai file riêng cho Claude Code và Codex | Nhóm dùng cả hai công cụ; sửa một chỗ | Root `CLAUDE.md` giờ được commit, ghi chú cá nhân chuyển sang `CLAUDE.local.md` |
| Spec task nằm cạnh module doc trong `docs/specs/<module>/` | Thư mục spec tách khỏi module doc; hoặc chỉ module doc | Agent đọc một thư mục là thấy quyết định lâu dài lẫn spec cũ; spec giữ lại sau khi xong để biết vì sao task ra như vậy | Thêm một loại file; phải tóm tắt phần lâu dài vào module doc cuối task |
| Sửa thẳng spec, không ghi lịch sử trong spec | Ghi thay đổi trong spec | Người đọc không gặp nội dung đã sai; lịch sử đã có trong Git | Muốn xem bản cũ phải xem Git |
| Agent tự báo xong theo ba nhóm (đúng spec, lệch, chưa kiểm chứng) | Lệnh `/pre-pr` người phải gõ | Đơn giản, không thêm thao tác; chỗ lệch bắt các yêu cầu đổi bằng prompt nhanh mà chưa ghi vào spec | Phụ thuộc agent làm đúng luật trong `AGENTS.md` |
| Agent được commit, push, mở PR, ghi Evidence và chuyển In Review khi người nói xong | Người tự làm từng bước | Giảm việc lặp; các điều kiện của Jira (Evidence, Reviewer) vẫn chặn nếu thiếu | Agent không chuyển Done và không merge |
| Hook chỉ chặn sửa `.env`, file khóa và cấu hình của chính hook, cho phép đọc | Chặn cả đọc, chặn nội dung giống token, tự format sau mỗi lần sửa | Môi trường dev, nhóm muốn linh hoạt; lefthook và CI đã format và quét secret | Hook không bắt được lệnh shell ghi đè file; giá trị trong `.env` mà agent đọc đi vào cuộc chat |
| Skill gốc ở `.agents/skills/`, `.claude/skills/` chỉ trỏ về | Symlink; chép hai bản | Symlink hay lỗi trên Windows; hai bản dễ lệch | Mỗi skill có thêm một file mỏng |
| Quyền hạn chi tiết (danh sách lệnh cho phép, cấm) chưa làm | Làm ngay trong `.claude/settings.json` | Ưu tiên quy trình trước, bảo mật để sau | Mỗi lệnh vẫn hỏi theo mặc định của Claude Code |
| Chưa biến luật nào thành kiểm tra tự động | Làm luôn một hai luật | Giữ PR gọn; skill `encode-invariant` chỉ là hướng dẫn | Luật như "`ai` không nối PostgreSQL" vẫn chỉ nằm trong docs |

## 4. Rủi ro và cách kiểm tra

Đây là nơi duy nhất ghi lệnh và kết quả kiểm tra của task; mục Verification của PR và Evidence trên Jira link về đây, không chép lại số liệu.

| Kiểm tra | Kết quả |
|---|---|
| `node --test scripts/claude-hooks.test.mjs` | 7 test qua, 0 lỗi (chạy lại sau khi merge `dev`, xem cuối mục) |
| Chạy tay `node scripts/claude-hooks.mjs guard` với JSON sửa `.env`, `.ENV`, `.claude/./settings.json`, `scripts/./claude-hooks.mjs` | Thoát mã 2 |
| Cùng lệnh với `infra/.env.example` và `docs/README.md`; với JSON hỏng | `.env.example` và file thường thoát mã 0; JSON hỏng thoát mã 2 |
| `.claude/settings.json` parse được bằng `JSON.parse` | Đã chạy |
| Kiểm mọi liên kết tương đối trong các file `.md` của task (script nhỏ, không đưa vào repo) | 46 liên kết, 0 hỏng |

Chưa kiểm chứng:

- Skill `spec-interview` và `encode-invariant` được Claude Code nạp ở phiên mới: chưa mở phiên mới để thử.
- Cả quy trình trên một task thật: sẽ thử trên SCRUM-304 (LLM Gateway) trước khi cả nhóm áp dụng; kết quả và chỗ vướng sẽ bổ sung vào `ai-workflow.md` mục 11.
- Codex có đọc `AGENTS.md` và `.agents/skills/` đúng như mô tả: chưa thử.

AI hỗ trợ: Claude Code soạn nội dung tài liệu, skill và hook từ các quyết định người làm đã chốt trong buổi hỏi đáp; người làm đọc lại và
kiểm bằng test của hook.

## 5. Còn mở

| Việc | Ghi chú |
|---|---|
| Thử quy trình trên SCRUM-304 rồi sửa hướng dẫn | Trước khi nhóm phải theo |
| Quyền hạn và bảo mật chi tiết | Để sau, ghi ở `ai-workflow.md` mục 11 |
| Lệnh `/pre-pr`, `/review-draft` | Chưa làm |
| Biến luật đã chốt thành kiểm tra tự động bằng `encode-invariant` | Task sau |
