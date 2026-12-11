# SCRUM-295: Monorepo và quy tắc nhánh

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S01: repo] Monorepo và quy tắc nhánh — https://bro73.atlassian.net/browse/SCRUM-295 |
| PR | https://github.com/KnowPathAI/knowpath-ai/pull/5 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh |
| Version hiện tại | 1.1 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1.0 | 2026-12-10 | Từ Phúc Nguyên | Bản đầu: tổng quan repo, `common`/`modules` của core, ai, web, quy ước dùng chung |
| 1.1 | 2026-12-11 | Từ Phúc Nguyên | Sửa theo review của Minh; cập nhật trạng thái cấp quyền write |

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

### 1.5. Tại sao chia thành các module này

Module chia theo **nhóm user story / người phụ trách**, không theo tầng kỹ thuật, để mỗi người
sở hữu một thư mục riêng (khớp 1–1 với `CODEOWNERS`) và mỗi bảng dữ liệu chỉ có một module ghi
(yêu cầu của S03).

| Module | Ở đâu | Phụ trách | Gồm |
|---|---|---|---|
| `ingestion`, `retrieval` | ai | Minh | Nạp nguồn, parse, index, tìm kiếm |
| `qa`, `mcp` | ai | Nguyên | Hỏi đáp có citation, agent mode, MCP, LLM gateway |
| `wiki_agent` / `wiki` | ai / core | Hải Đăng | Sinh và lint wiki, knowledge graph |
| `learning` | ai (+ core) | Khoa | Quiz, flashcard, Feynman, learner memory |
| `generation` | ai | Tuấn | Tạo slide, video |
| `auth`, `workspace`, `notification`, `admin` | core | Dùng chung (theo story) | Tài khoản, workspace, thông báo, quản trị |
| `features/{qa,wiki,graph,study,admin,account}` | web | Theo cùng nhóm trên | Màn hình tương ứng |

Lợi ích: PR của một người gần như chỉ chạm thư mục của mình (ít conflict), reviewer biết ngay ai
duyệt phần nào, và thêm domain mới chỉ là thêm một package, không đụng code cũ.

## 2. Quy ước chuẩn áp dụng

| Lĩnh vực | Quy ước |
|---|---|
| Lỗi trả về | RFC 7807 `ProblemDetail`, cùng hình dạng ở cả hai backend |
| Phân trang | `PageResponse` record (core) |
| Auth | JWT qua Spring Security OAuth2 Resource Server + Nimbus (JWKS) |
| Phiên bản | Spring Boot 4.2.0 (bản ổn định mới nhất, xác nhận trên Maven Central) |
| Persistence | Spring Data JPA (dữ liệu quan hệ nhiều: wiki + revision, link kiểu graph, learner memory) |
| Token giữa các service | `services/core` tự phát hành và tự verify JWT; publish `/.well-known/jwks.json` để `services/ai` verify token nội bộ |
| FE | Vite, React, TanStack Query, axios interceptor (auth + refresh-token single-flight), oxlint |

## 3. `services/core` (Spring Boot 4.2.0, package `com.kpa.core`)

### 3.1. `common/` — đã có code

| Package | Thành phần | Làm gì |
|---|---|---|
| `common/security` | `JwtKeyService`, `PemKeys` | Tạo hoặc nạp cặp khóa RSA để ký/verify JWT |
| | `TokenIssuer` | Phát hành access token (người dùng) và token nội bộ cho `services/ai` |
| | `SecurityConfiguration` | Spring Security: OAuth2 Resource Server, verify JWT cục bộ, route công khai/bảo vệ |
| | `JwksController` | Publish `/.well-known/jwks.json` để `services/ai` verify token nội bộ |
| `common/error` | `ErrorCode` | Enum trung tâm: httpStatus + `code` máy đọc được + message template |
| | `DomainException` | Exception nghiệp vụ mọi module cùng ném, mang một `ErrorCode` |
| | `GlobalExceptionHandler` | Bắt mọi lỗi, trả `ProblemDetail` có field `code` |
| `common/dto` | `PageResponse` | Record phân trang dùng chung |

### 3.2. `modules/` — mới là khung package, chưa có code nghiệp vụ

| Module | Sẽ chứa |
|---|---|
| `auth` | Tài khoản, đăng nhập, đăng ký, role (dùng `common.security` để phát/verify token) |
| `workspace` | Workspace, thành viên, phân quyền, chia sẻ |
| `wiki` | Trang wiki + revision; core là nơi ghi duy nhất, `services/ai` ghi qua đây |
| `learning` | Kết quả quiz, lịch flashcard (FSRS), lộ trình học |
| `notification` | Thông báo trong app và email |
| `admin` | Cấu hình model AI, quota, quản trị |

### 3.3. Công cụ

- **Error code**: một chuỗi `detail` đơn thuần không an toàn để FE `switch` theo, nên mỗi lỗi có
  thêm `code` ổn định từ `ErrorCode`, gắn vào `ProblemDetail` như extension property.
- **Lombok + MapStruct**: Lombok (`@Builder`,…) cho DTO/value object, MapStruct cho mapping
  entity ⇄ DTO. `maven-compiler-plugin` khai báo `annotationProcessorPaths` đúng thứ tự (lombok →
  `lombok-mapstruct-binding` → `mapstruct-processor`) để hai processor thấy code sinh ra của nhau;
  đã verify bằng test thật `MapperToolchainTest`.

## 4. `services/ai` (FastAPI, Python 3.12+, package `app`)

### 4.1. `common/` — đã có code

| File | Làm gì |
|---|---|
| `common/auth.py` | `require_internal_token`: verify token nội bộ do core phát, lấy khóa qua JWKS của core |
| `common/config.py` | `Settings` (pydantic-settings), đọc cấu hình từ biến môi trường |
| `common/errors.py` | Handler trả `problem+json` cùng hình dạng với core (validation, lỗi nghiệp vụ, lỗi bất ngờ) |
| `common/gateway/` | Khung cho LLM Gateway client (S10): mọi module gọi LLM qua đây, không gọi trực tiếp |

### 4.2. `modules/` — mới là khung package, chưa có code nghiệp vụ

| Module | Sẽ chứa |
|---|---|
| `ingestion` | Parse tài liệu, chia chunk |
| `retrieval` | Embedding, tìm kiếm vector/keyword trên OpenSearch |
| `qa` | Hỏi đáp có citation, agent mode |
| `mcp` | MCP server cho client bên ngoài |
| `wiki_agent` | Agent ingest + lint wiki; chỉ đề xuất sửa, core mới là nơi lưu |
| `learning` | Sinh quiz, chấm Feynman, tính lịch FSRS |
| `generation` | Tạo slide và video |

Không thêm thư viện mapper/builder như Lombok + MapStruct: Pydantic đã có validation qua
constructor và `.model_copy(update=...)`.

## 5. `apps/web` (Vite + React 19 + TypeScript)

### 5.1. Phần dùng chung — đã có code

| Thư mục | Thành phần | Làm gì |
|---|---|---|
| `app/` | `providers/app-providers.tsx` | Gắn TanStack Query + auth context cho cả app |
| | `router.tsx`, `root-layout.tsx` | Định tuyến (route theo role) và layout gốc |
| `context/` | `auth-context.tsx` | Trạng thái đăng nhập dùng chung |
| `lib/` | `http/axios-client.ts`, `http/token-store.ts` | Axios client, interceptor gắn token + refresh-token single-flight |
| | `api-error.ts` | Parse `ProblemDetail` thành lỗi thống nhất cho toàn FE |
| | `query-client.ts` | Cấu hình TanStack Query |
| | `env.ts`, `utils.ts` | Đọc biến môi trường, hàm tiện ích |
| `components/ui/` | shadcn/ui | Component UI sinh bằng CLI thật (`npx shadcn@latest init`), config `components.json` |

### 5.2. `features/` — mới là trang rỗng, chưa có nghiệp vụ

| Feature | Sẽ chứa |
|---|---|
| `qa` | Chat hỏi đáp có citation |
| `wiki` | Xem/sửa wiki |
| `graph` | Knowledge graph |
| `study` | Quiz, flashcard, Feynman, lộ trình |
| `admin` | Cấu hình provider, quota, giám sát |
| `account` | Tài khoản, workspace, tạo học liệu |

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

Repo public dưới org `KnowPathAI`, ruleset áp sẵn cho `dev`. Branch protection trên `main`:

| Rule | Giá trị | Ý nghĩa |
|---|---|---|
| Bắt buộc PR | Bật | Không push thẳng vào `main` |
| Số approval tối thiểu | 1 | Cần người khác duyệt trước khi merge |
| Review của code owner | Bật | Approval phải có người được ghi trong `CODEOWNERS` cho phần code bị sửa |
| Approval sau lần push cuối | Bật | Người push commit cuối không tự duyệt cho mình được |
| Hủy approval khi có commit mới | Bật | Sửa code sau khi được duyệt thì phải duyệt lại |
| Admin bypass | Cho phép | Admin có thể merge/push bỏ qua các rule trên trong trường hợp khẩn cấp; dùng xong phải ghi lý do vào PR hoặc work doc của task. Áp dụng cả `dev` |
| Force-push, xóa nhánh | Cấm | Bảo vệ lịch sử `main` |

Repo để public vì branch-protection API là tính năng trả phí trên repo private theo gói của org này; repo không có secret thật (đã
kiểm tra trước khi đổi visibility).

## 9. Còn mở

- Quyền `push` (write) đã cấp cho Minh (có hiệu lực ngay) và đã gửi lời mời repo cho Khoa (`Nibphamm`), Hải Đăng
  (`haidang2312`), Tuấn (`tuall-205`). Ba người này cần chấp nhận lời mời org và lời mời repo; sau đó
  CODEOWNERS hết báo "Unknown owner" và approval của họ mới được tính.
- `docs/coding-rules.md` (S07) chưa tồn tại, chỉ mới được tham chiếu.
