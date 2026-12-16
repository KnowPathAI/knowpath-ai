# SCRUM-295: Monorepo và quy tắc nhánh

| Thông tin        | Nội dung                                                                                 |
| ---------------- | ---------------------------------------------------------------------------------------- |
| Task             | [KPA S01: repo] Monorepo và quy tắc nhánh — https://bro73.atlassian.net/browse/SCRUM-295 |
| PR               | https://github.com/KnowPathAI/knowpath-ai/pull/5                                         |
| Người làm docs   | Từ Phúc Nguyên                                                                           |
| Người review     | Dương Hồng Minh                                                                          |
| Version hiện tại | 1.3                                                                                      |

| Version | Ngày       | Người làm docs | Thay đổi                                                                          |
| ------- | ---------- | -------------- | --------------------------------------------------------------------------------- |
| 1.0     | 2026-12-10 | Từ Phúc Nguyên | Bản đầu: tổng quan repo, `common`/`modules` của core, ai, web, quy ước dùng chung |
| 1.1     | 2026-12-11 | Từ Phúc Nguyên | Sửa theo review của Minh; cập nhật trạng thái cấp quyền write                     |
| 1.2     | 2026-12-14 | Từ Phúc Nguyên | Bỏ tham chiếu tới file chỉ có trên máy cá nhân                                    |
| 1.3     | 2026-12-14 | Từ Phúc Nguyên | Sắp lại theo khuôn work doc cho task hạ tầng (`work-doc-guide.md` mục 3.4)        |

## 1. Mục tiêu

Dựng một repo duy nhất có khung chạy được cho ba codebase (`services/core`, `services/ai`,
`apps/web`), `CODEOWNERS`, mẫu PR và branch protection, để cả nhóm bắt đầu code Sprint 1 trên cùng
cấu trúc.

## 2. Thay đổi

### 2.1. Repo

Một monorepo gồm `apps/web`, `services/core`, `services/ai`, `infra`, `evals`, `prompts`, `docs`.
Hai backend build và deploy độc lập; CI (S06) lọc theo thư mục để PR chỉ sửa một service thì không
build service kia.

Cả hai backend chia package giống nhau, web theo cùng ý:

|         | `common/`                                                              | `modules/<domain>`                                                                                                                                                              |
| ------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chứa gì | Cross-cutting: security config, xử lý lỗi chung, DTO/schema dùng chung | Một package cho mỗi domain nghiệp vụ (`auth`, `wiki`, `learning`,… ở core; `retrieval`, `qa`, `wiki_agent`,… ở ai), tự chứa controller/service/repository (hoặc router/service) |
| Ở web   | `lib/` + `context/`                                                    | `features/<name>`                                                                                                                                                               |

Module chia theo nhóm user story và người phụ trách, khớp 1–1 với `CODEOWNERS`:

| Module                                         | Ở đâu       | Phụ trách               | Gồm                                               |
| ---------------------------------------------- | ----------- | ----------------------- | ------------------------------------------------- |
| `ingestion`, `retrieval`                       | ai          | Minh                    | Nạp nguồn, parse, index, tìm kiếm                 |
| `qa`, `mcp`                                    | ai          | Nguyên                  | Hỏi đáp có citation, agent mode, MCP, LLM gateway |
| `wiki_agent` / `wiki`                          | ai / core   | Hải Đăng                | Sinh và lint wiki, knowledge graph                |
| `learning`                                     | ai (+ core) | Khoa                    | Quiz, flashcard, Feynman, learner memory          |
| `generation`                                   | ai          | Tuấn                    | Tạo slide, video                                  |
| `auth`, `workspace`, `notification`, `admin`   | core        | Dùng chung (theo story) | Tài khoản, workspace, thông báo, quản trị         |
| `features/{qa,wiki,graph,study,admin,account}` | web         | Theo cùng nhóm trên     | Màn hình tương ứng                                |

### 2.2. `services/core` (Spring Boot 4.2.0, Java 21, package `com.kpa.core`)

`common/` đã có code:

| Package           | Thành phần                 | Làm gì                                                                             |
| ----------------- | -------------------------- | ---------------------------------------------------------------------------------- |
| `common/security` | `JwtKeyService`, `PemKeys` | Tạo hoặc nạp cặp khóa RSA để ký/verify JWT                                         |
|                   | `TokenIssuer`              | Phát hành access token (người dùng) và token nội bộ cho `services/ai`              |
|                   | `SecurityConfiguration`    | Spring Security: OAuth2 Resource Server, verify JWT cục bộ, route công khai/bảo vệ |
|                   | `JwksController`           | Publish `/.well-known/jwks.json` để `services/ai` verify token nội bộ              |
| `common/error`    | `ErrorCode`                | Enum trung tâm: httpStatus + `code` máy đọc được + message template                |
|                   | `DomainException`          | Exception nghiệp vụ mọi module cùng ném, mang một `ErrorCode`                      |
|                   | `GlobalExceptionHandler`   | Bắt mọi lỗi, trả `ProblemDetail` có field `code`                                   |
| `common/dto`      | `PageResponse`             | Record phân trang dùng chung                                                       |

`modules/` mới là khung package, chưa có code nghiệp vụ:

| Module         | Sẽ chứa                                                                           |
| -------------- | --------------------------------------------------------------------------------- |
| `auth`         | Tài khoản, đăng nhập, đăng ký, role (dùng `common.security` để phát/verify token) |
| `workspace`    | Workspace, thành viên, phân quyền, chia sẻ                                        |
| `wiki`         | Trang wiki + revision; core là nơi ghi duy nhất, `services/ai` ghi qua đây        |
| `learning`     | Kết quả quiz, lịch flashcard (FSRS), lộ trình học                                 |
| `notification` | Thông báo trong app và email                                                      |
| `admin`        | Cấu hình model AI, quota, quản trị                                                |

Mỗi lỗi có `code` ổn định từ `ErrorCode`, gắn vào `ProblemDetail` như extension property, để FE
`switch` theo `code` thay vì chuỗi `detail`. Lombok (`@Builder`,…) dùng cho DTO/value object,
MapStruct cho mapping entity ⇄ DTO; `maven-compiler-plugin` khai báo `annotationProcessorPaths` theo
thứ tự lombok → `lombok-mapstruct-binding` → `mapstruct-processor` để hai processor thấy code sinh
ra của nhau.

### 2.3. `services/ai` (FastAPI, Python 3.12+, package `app`)

`common/` đã có code:

| File               | Làm gì                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------- |
| `common/auth.py`   | `require_internal_token`: verify token nội bộ do core phát, lấy khóa qua JWKS của core      |
| `common/config.py` | `Settings` (pydantic-settings), đọc cấu hình từ biến môi trường                             |
| `common/errors.py` | Handler trả `problem+json` cùng hình dạng với core (validation, lỗi nghiệp vụ, lỗi bất ngờ) |
| `common/gateway/`  | Khung cho LLM Gateway client (S10): mọi module gọi LLM qua đây, không gọi trực tiếp         |

`modules/` mới là khung package:

| Module       | Sẽ chứa                                                        |
| ------------ | -------------------------------------------------------------- |
| `ingestion`  | Parse tài liệu, chia chunk                                     |
| `retrieval`  | Embedding, tìm kiếm vector/keyword trên OpenSearch             |
| `qa`         | Hỏi đáp có citation, agent mode                                |
| `mcp`        | MCP server cho client bên ngoài                                |
| `wiki_agent` | Agent ingest + lint wiki; chỉ đề xuất sửa, core mới là nơi lưu |
| `learning`   | Sinh quiz, chấm Feynman, tính lịch FSRS                        |
| `generation` | Tạo slide và video                                             |

### 2.4. `apps/web` (Vite + React 19 + TypeScript)

| Thư mục          | Thành phần                                    | Làm gì                                                                          |
| ---------------- | --------------------------------------------- | ------------------------------------------------------------------------------- |
| `app/`           | `providers/app-providers.tsx`                 | Gắn TanStack Query + auth context cho cả app                                    |
|                  | `router.tsx`, `root-layout.tsx`               | Định tuyến (route theo role) và layout gốc                                      |
| `context/`       | `auth-context.tsx`                            | Trạng thái đăng nhập dùng chung                                                 |
| `lib/`           | `http/axios-client.ts`, `http/token-store.ts` | Axios client, interceptor gắn token + refresh-token single-flight               |
|                  | `api-error.ts`                                | Parse `ProblemDetail` thành lỗi thống nhất cho toàn FE                          |
|                  | `query-client.ts`                             | Cấu hình TanStack Query                                                         |
|                  | `env.ts`, `utils.ts`                          | Đọc biến môi trường, hàm tiện ích                                               |
| `components/ui/` | shadcn/ui                                     | Component UI sinh bằng CLI (`npx shadcn@latest init`), config `components.json` |

`features/` (`qa`, `wiki`, `graph`, `study`, `admin`, `account`) mới là trang rỗng.

### 2.5. API contract (cho S04, Sprint 1)

`docs/api/{core,ai}.openapi.yaml` và `docs/api/events.schema.json`. TS client cho `apps/web` ở
`apps/web/src/lib/api-client/`, không commit (gitignore), sinh lại lúc dev/build. `services/core`
dùng springdoc-openapi, sinh OpenAPI spec từ code controller (code-first).

### 2.6. Quy ước dùng chung

| Mục                    | Quy ước                                                                                                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Lỗi trả về             | RFC 7807 `ProblemDetail`, cùng hình dạng ở cả hai backend                                                                                                                                                                                        |
| Phân trang             | `PageResponse` record (core)                                                                                                                                                                                                                     |
| Auth                   | JWT qua Spring Security OAuth2 Resource Server + Nimbus (JWKS); core tự phát hành và verify, publish `/.well-known/jwks.json` để `services/ai` verify token nội bộ                                                                               |
| Persistence            | Spring Data JPA                                                                                                                                                                                                                                  |
| FE                     | Vite, React, TanStack Query, axios interceptor (auth + refresh-token single-flight), oxlint                                                                                                                                                      |
| Git                    | Commit/PR title `type(scope): description` (`type` ∈ feat/fix/docs/refactor/test/chore, `scope` bắt buộc, không gộp). Branch `<name>/<type>-<topic>`. Jira ref trong body (`Refs: SCRUM-XXX`). Không ghi dòng attribution AI trong commit hay PR |
| Tên file trong `docs/` | Lowercase kebab-case, đặt theo nội dung, không theo mã Jira. Trừ file GitHub bắt buộc đúng tên (`README.md`, `CLAUDE.md`, `LICENSE`, `CODEOWNERS`, `PULL_REQUEST_TEMPLATE.md`)                                                                   |
| `docs/`                | Knowledge docs (`docs/*.md`, `db/`, `lld/`, `ui/`, `research/`, `api/`) đặt tên theo chủ đề, dùng lâu dài; work docs (`docs/work/<jira-key>-<slug>.md`) gắn với một task                                                                         |

### 2.7. GitHub repo

Repo public dưới org `KnowPathAI`, ruleset áp sẵn cho `dev`. Branch protection trên `main`:

| Rule                           | Giá trị  | Ý nghĩa                                                                                                                                          |
| ------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bắt buộc PR                    | Bật      | Không push thẳng vào `main`                                                                                                                      |
| Số approval tối thiểu          | 1        | Cần người khác duyệt trước khi merge                                                                                                             |
| Review của code owner          | Bật      | Approval phải có người được ghi trong `CODEOWNERS` cho phần code bị sửa                                                                          |
| Approval sau lần push cuối     | Bật      | Người push commit cuối không tự duyệt cho mình được                                                                                              |
| Hủy approval khi có commit mới | Bật      | Sửa code sau khi được duyệt thì phải duyệt lại                                                                                                   |
| Admin bypass                   | Cho phép | Admin có thể merge/push bỏ qua các rule trên trong trường hợp khẩn cấp; dùng xong phải ghi lý do vào PR hoặc work doc của task. Áp dụng cả `dev` |
| Force-push, xóa nhánh          | Cấm      | Bảo vệ lịch sử `main`                                                                                                                            |

## 3. Quyết định và đánh đổi

| Quyết định                                                   | Phương án khác                                                                                             | Lý do chọn                                                                                                                                                                                          | Đánh đổi                                                          |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Một monorepo                                                 | Mỗi codebase một repo                                                                                      | Cả 5 người code trên cả ba trong cùng sprint; một lịch sử PR, Jira (`SCRUM-xxx`) khớp thẳng `git log`; không phải đồng bộ version giữa nhiều repo                                                   | CI phải lọc theo thư mục để không build thừa                      |
| `apps/web` là một SPA, route theo role (Guest/Learner/Admin) | Tách app riêng theo role                                                                                   | Các tính năng dùng chung design system, auth state, API client; Admin chỉ là route sau role check                                                                                                   | Bundle chung cho mọi role                                         |
| `common/` + `modules/<domain>` ở cả hai backend              | Layer-first thuần (`controller/`, `service/`, `repository/` chung); feature-first thuần không có `common/` | Layer-first khiến mọi người sửa chung thư mục, conflict liên tục; feature-first thuần không có chỗ cho code cross-cutting. Cùng tên `common` ở hai backend để `coding-rules.md` nói quy tắc một lần | Phải giữ kỷ luật không đưa nghiệp vụ vào `common/`                |
| Module chia theo nhóm user story và người phụ trách          | Chia theo tầng kỹ thuật                                                                                    | PR của một người gần như chỉ chạm thư mục của mình; reviewer biết ngay ai duyệt phần nào; mỗi bảng dữ liệu chỉ một module ghi (yêu cầu của S03)                                                     | Domain dùng chung (`auth`, `workspace`) không có một chủ duy nhất |
| Lombok + MapStruct ở core                                    | Map tay                                                                                                    | Bớt code lặp cho DTO và mapping                                                                                                                                                                     | Thêm annotation processor, phải giữ đúng thứ tự khai báo          |
| Không thêm thư viện mapper/builder ở ai                      | Thêm thư viện tương tự Lombok/MapStruct                                                                    | Pydantic đã có validation qua constructor và `.model_copy(update=...)`                                                                                                                              |                                                                   |
| TS client không commit, sinh lúc dev/build                   | Commit client đã sinh                                                                                      | Tránh client cũ vẫn compile được nhưng sai lúc runtime                                                                                                                                              | Cần bước sinh client trong `predev`/`prebuild` (S04)              |
| Spec của core sinh từ code (springdoc, code-first)           | Viết YAML tay                                                                                              | YAML viết tay dễ lệch khỏi endpoint                                                                                                                                                                 | Spec chỉ có sau khi có controller                                 |
| Tên file `docs/` viết thường kebab-case                      | `CODING_RULES.md` như mô tả S07                                                                            | Đa số output Sprint 0 trên Jira đã viết thường (`hld.md`, `db/`, `lld/`, `ui/*.md`, `research/*.md`); `CODING_RULES.md` là ngoại lệ duy nhất, coi là lỗi gõ                                         | Tên file khác chữ trong mô tả S07                                 |
| Repo public                                                  | Private                                                                                                    | Branch-protection API là tính năng trả phí trên repo private theo gói của org; repo không có secret thật (đã kiểm tra trước khi đổi visibility)                                                     | Mã nguồn công khai                                                |

## 4. Rủi ro và cách kiểm tra

| Rủi ro                                               | Cách kiểm tra                                                                       |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Lombok và MapStruct không thấy code sinh ra của nhau | `MapperToolchainTest` (core) chạy qua                                               |
| Web build lỗi trên Node cũ                           | README ghi Node `^20.19.0 \|\| >=22.12.0`; `npm test` (2 test) và `oxlint` chạy qua |
| Hướng dẫn chạy sai trên máy sạch                     | Minh chạy lại web build, test core và `/health` của ai trên checkout sạch           |
| `CODEOWNERS` báo "Unknown owner"                     | Kiểm tra lại trên GitHub sau khi các thành viên nhận lời mời (mục 6)                |

## 5. PR

https://github.com/KnowPathAI/knowpath-ai/pull/5

## 6. Còn mở

- Quyền `push` (write) đã cấp cho Minh; Khoa (`Nibphamm`), Hải Đăng (`haidang2312`), Tuấn
  (`tuall-205`) cần chấp nhận lời mời org và lời mời repo. Sau đó `CODEOWNERS` hết báo "Unknown
  owner" và approval của họ mới được tính.
- `docs/rules/coding-rules.md` (S07) chưa có trong PR này, nằm ở PR #6.
