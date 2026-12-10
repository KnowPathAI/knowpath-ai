# SCRUM-295: Monorepo và quy tắc nhánh

**Task:** [KPA S01: repo] Monorepo và quy tắc nhánh — https://bro73.atlassian.net/browse/SCRUM-295
**PR:** https://github.com/KnowPathAI/knowpath-ai/pull/5
**Người review:** Tuấn

Tại sao repo và cả ba codebase được dựng như thế này, từ tổng quát đến chi tiết từng
service/module — để người review hiểu lý do trước khi duyệt.

## 1. Tổng quan repo

### 1.1. Một monorepo, không tách nhiều repo

Một repo (`apps/web`, `services/core`, `services/ai`, `infra`, `evals`, `prompts`, `docs`) tại
`Capstone/knowpath-ai`. Hai backend build/deploy độc lập (§3), nhưng cả 5 người code trên cả ba
trong cùng sprint — một repo = một lịch sử PR, Jira (`SCRUM-xxx`) khớp thẳng `git log`, không cần
đồng bộ version qua nhiều repo ở quy mô capstone.

### 1.2. `apps/web` là một SPA, không nhiều app

Một React app với route theo role (Guest/Learner/Admin), không tách app riêng theo role — các
tính năng (Q&A, wiki, graph, study, admin) dùng chung design system, auth state, API client.
Admin chỉ là route thêm sau role check, không phải sản phẩm khác.

### 1.3. CI phải phân biệt được hai backend

`services/core` và `services/ai` build/test riêng; CI (S06) path-filter để PR chỉ sửa một service
thì không chạy build của service kia — hai toolchain (Maven vs. pip) không chia sẻ được gì trong
pipeline.

### 1.4. Cấu trúc package: `common/` + `modules/`

Áp dụng giống nhau ở cả hai backend (và mirror ở FE):

| | `common/` | `modules/<domain>` |
|---|---|---|
| Chứa gì | Cross-cutting: security config, global error handling, DTO/schema dùng chung | Một package/domain nghiệp vụ (`auth`, `wiki`, `learning`,… ở core; `retrieval`, `qa`, `wiki_agent`,… ở ai), tự chứa controller/service/repository (hoặc router/service) |
| Vì sao | Layer-first thuần (chung `controller/`, `service/`, `repository/`) khiến mọi người sửa chung thư mục, conflict liên tục | Feature-first thuần không có `common/` khiến code cross-cutting không có nhà, bị lặp/rải rác |

`apps/web` mirror bằng `lib/` + `context/` (cross-cutting) và `features/<name>` (domain). Cùng
tên `common` ở cả hai backend để `coding-rules.md` (S07) chỉ cần nói quy tắc này một lần.

## 2. Convention mượn từ dự án trước của team (fcourt, SBA301-SU26-BRO73)

Dùng lại convention thật từ `fcourt-backend`/`fcourt-web` thay vì bịa mới:

- Lỗi trả về RFC 7807 `ProblemDetail` — cùng hình dạng ở cả hai backend.
- `PageResponse` record cho phân trang (core).
- JWT auth qua Spring Security OAuth2 Resource Server + Nimbus (JWKS-based).
- FE: Vite, React, TanStack Query, axios interceptor (auth + refresh-token single-flight), oxlint.

Làm thêm so với fcourt-backend (không phải lệch convention, mà là phần fcourt chưa có hoặc chưa
chuẩn, nên bổ sung/chuẩn hóa thêm):

- Nâng lên **Spring Boot 4.2.0** (bản ổn định mới nhất, xác nhận trên Maven Central).
- Dùng **Spring Data JPA** thay vì JDBC thuần (dữ liệu KPA quan hệ nhiều hơn: wiki + revision,
  link kiểu graph, learner memory).
- **JWKS không qua mạng**: `services/core` tự phát hành và tự verify JWT (không có auth-service
  riêng), nhưng vẫn publish `/.well-known/jwks.json` vì `services/ai` verify token nội bộ của
  core là quan hệ hai service thật.
- **Một hình dạng lỗi thống nhất cho cả hai backend** — 13 service của fcourt không khớp nhau ở
  điểm này (đã check), nên chuẩn hóa ngay từ đầu thay vì lặp lại.

## 3. `services/core` (Spring Boot)

### 3.1. Error code

`common/error/ErrorCode` là enum trung tâm (httpStatus, `code` máy đọc được, message template),
ném qua `DomainException`. Handler gắn `code` vào `ProblemDetail` làm extension property. Tham
khảo `ErrorEnum` của `BRO73/BE` và `problem.setProperty("code", ...)` của `facility-service`
(fcourt) — một chuỗi `detail` đơn thuần không an toàn để FE switch theo, code thì có.

### 3.2. Lombok + MapStruct

Lombok (`@Builder`,…) cho DTO/value object, MapStruct cho mapping entity ⇄ DTO.
`maven-compiler-plugin` có `annotationProcessorPaths` đúng thứ tự (lombok →
`lombok-mapstruct-binding` → `mapstruct-processor`) để hai annotation processor thấy được code
sinh ra của nhau. Verify bằng test thật (`MapperToolchainTest`), không chỉ check dependency
resolve được. Khớp convention của `BRO73/BE` (`@Getter @Setter @Builder`).

## 4. `services/ai` (FastAPI)

Không cần thêm lib mapper/builder tương đương Lombok+MapStruct — Pydantic đã có validation qua
constructor và `.model_copy(update=...)` cho cùng mục đích.

## 5. `apps/web`

### 5.1. shadcn/ui

Output CLI thật nằm ở `apps/web/src/components/ui/`, config `components.json`, utils
`src/lib/utils.ts` — convention mặc định của tool. `fcourt-web` có file đặt tên như shadcn/ui
nhưng chưa từng setup qua CLI thật (không `components.json`, không có Radix trong
`package.json` — đã check), các file đó bị loại khỏi TypeScript build của chính nó. Ở đây chạy
CLI thật (`npx shadcn@latest init`) thay vì lặp lại setup dở dang đó.

## 6. API contract (cho S04, Sprint 1)

`docs/api/{core,ai}.openapi.yaml` và `docs/api/events.schema.json`. TS client cho `apps/web` ở
`apps/web/src/lib/api-client/`, **không commit** (gitignore) — sinh lại lúc dev/build để tránh
client cũ compile được nhưng fail âm thầm lúc runtime. `services/core` dùng springdoc-openapi,
sinh OpenAPI spec từ code controller thật (code-first) thay vì file YAML viết tay dễ lệch khỏi
endpoint thật.

## 7. Quy ước dùng chung

### 7.1. Git

Commit/PR title: `type(scope): description` (`type` ∈ feat/fix/docs/refactor/test/chore,
`scope` bắt buộc, không gộp). Branch: `<name>/<type>-<topic>`. Jira ref trong body
(`Refs: SCRUM-XXX`), không ở subject. Không attribution AI. Khớp rule contribution của chính
`fcourt-backend`. Bản thực thi đầy đủ: `CLAUDE.md` (không commit, local only).

### 7.2. Đặt tên file trong `docs/`

Lowercase kebab-case, đặt theo nội dung chứ không theo mã Jira. Trừ file GitHub bắt buộc đúng
tên (`README.md`, `CLAUDE.md`, `LICENSE`, `CODEOWNERS`, `PULL_REQUEST_TEMPLATE.md`). Chọn vì
chính text Jira Sprint 0 cũng đã viết thường ở đa số task (`hld.md`, `db/`, `lld/`, `ui/*.md`,
`research/*.md`), chỉ S07 viết hoa (`CODING_RULES.md`) — coi là lỗi gõ, không theo.

### 7.3. Không gian `docs/`: knowledge vs. work

| | Knowledge docs (`docs/*.md`, `db/`, `lld/`, `ui/`, `research/`, `api/`) | Work docs (`docs/work/`) |
|---|---|---|
| Nội dung | Sản phẩm/tài liệu tham khảo thật của task | "Tại sao tôi làm task này thế này" cho reviewer |
| Đặt tên | Theo chủ đề, không mã Jira | `<jira-key>-<slug>.md` |
| Vòng đời | Lâu dài, dùng chung cả team | Gắn với đúng 1 task |

Khi một quyết định trong work doc trở thành convention dùng chung lâu dài, rút ra ghi vào
knowledge doc tương ứng; work doc chỉ link sang.

## 8. GitHub repo

Repo public dưới org `KnowPathAI`, branch protection trên `main` (PR + 1 approval, không
force-push, không xóa, áp dụng cả admin), ruleset áp sẵn cho `dev`. Public vì branch-protection
API là tính năng trả phí trên repo private theo gói của org này; repo không có secret thật (đã
kiểm tra trước khi đổi visibility).

## 9. Còn mở

- Cấp quyền `push` cho 4 thành viên còn lại (Minh, Khoa, Hải Đăng, Tuấn) — bị chặn bởi permission
  classifier của Claude Code, cần làm thủ công qua GitHub Settings → Collaborators.
- `docs/coding-rules.md` (S07) chưa tồn tại, chỉ mới được tham chiếu.
