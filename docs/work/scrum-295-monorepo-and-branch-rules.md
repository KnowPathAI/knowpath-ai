# SCRUM-295: Monorepo và quy tắc nhánh

**Task:** [KPA S01: repo] Monorepo và quy tắc nhánh — https://bro73.atlassian.net/browse/SCRUM-295
**PR:** https://github.com/KnowPathAI/knowpath-ai/pull/5
**Review:** Tuấn

Tại sao repo và cả ba codebase được dựng như thế này — để người review (Minh) hiểu lý do trước
khi duyệt, và để sau này không ai âm thầm đổi khác đi mà không biết vì sao nó từng là vậy.

## Repo layout

**Quyết định**: một monorepo (`apps/web`, `services/core`, `services/ai`, `infra`, `evals`,
`prompts`, `docs`), nằm ở `Capstone/knowpath-ai`, không tách thành nhiều repo riêng theo service.

**Vì sao**: hai backend build và deploy độc lập (xem CI bên dưới), nhưng cả 5 người đều code trên
cả ba trong cùng sprint — một repo nghĩa là một lịch sử PR, một chỗ đối chiếu Jira (`SCRUM-xxx`
khớp thẳng với `git log`), và không cần đồng bộ version qua nhiều repo ở quy mô capstone.

## apps/web: một SPA, không nhiều app

**Quyết định**: một React app duy nhất với route theo role (Guest/Learner/Admin), không tách
app riêng theo role.

**Vì sao**: các tính năng (Q&A, wiki, graph, study, admin) dùng chung design system, auth state,
API client. Tách nhiều app sẽ lặp lại toàn bộ phần đó mà không được lợi gì ở quy mô này — Admin
chỉ là thêm route sau role check, không phải sản phẩm khác.

## Hai backend build độc lập, CI phải phân biệt được

**Quyết định**: `services/core` (Spring Boot) và `services/ai` (FastAPI) mỗi cái build/test riêng;
CI (S06) dùng path-filter để một PR chỉ sửa một service thì không chạy build của service kia.

**Vì sao**: hai toolchain khác ngôn ngữ (Maven vs. pip) không chia sẻ được gì trong pipeline, chạy
cả hai trên mọi PR tốn CI time vô ích khi nhóm push nhiều PR một ngày.

## Cấu trúc package: `common/` + `modules/`, không theo layer-first thuần

**Quyết định**: cả hai backend dùng `common/` (chỉ cross-cutting: security config, global error
handling, DTO/schema dùng chung) cộng `modules/<domain>` (mỗi domain nghiệp vụ một package —
`auth`, `wiki`, `learning`,… ở core; `retrieval`, `qa`, `wiki_agent`,… ở ai), mỗi domain tự chứa
controller/service/repository (hoặc router/service) bên trong nó.

**Vì sao**: layer-first thuần (một `controller/`, `service/`, `repository/` chung cho cả app)
khiến ai cũng sửa chung một thư mục bất kể feature nào mình phụ trách — conflict liên tục, và
không có chỗ nào gom "mọi thứ về wiki". Feature-first thuần không có `common/` thì lại khiến code
cross-cutting (security, error handling) không có nhà, bị lặp hoặc rải rác khắp domain.
`common/` + `modules/` có được cohesion theo domain mà không mất chỗ chung cho code dùng chung.
Áp dụng giống hệt (cùng tên `common`) ở cả `services/core` và `services/ai` để `coding-rules.md`
(S07) chỉ cần nói quy tắc này một lần cho cả hai ngôn ngữ. `apps/web` mirror lại bằng `lib/` +
`context/` (cross-cutting) và `features/<name>` (domain), cùng lý do.

## Convention mượn từ dự án trước của team (fcourt, SBA301-SU26-BRO73)

**Quyết định**: dùng lại convention thật từ dự án Spring Boot (`fcourt-backend`) và React
(`fcourt-web`) trước đó của team thay vì bịa convention mới:

- Lỗi trả về dạng RFC 7807 `ProblemDetail` (`GlobalExceptionHandler` ở core, handler
  `problem+json` ở ai) — cùng hình dạng ở cả hai backend, `apps/web` chỉ cần một chỗ xử lý lỗi.
- `PageResponse` record cho phân trang (core).
- JWT auth qua Spring Security OAuth2 Resource Server + Nimbus (JWKS-based), không tự viết
  `JwtUtil`/`OncePerRequestFilter`.
- `apps/web`: Vite, React, TanStack Query (`query-client.ts` + `AppProviders`), axios client có
  cặp interceptor request/response cho auth + refresh-token single-flight, oxlint.

**Chỗ cố ý lệch khỏi fcourt-backend, và vì sao**:

| Quyết định | fcourt-backend làm gì | Vì sao không copy |
|---|---|---|
| Spring Boot 4.2.0 | Hầu hết 3.5.16 (riêng `gateway-service` đã chạy Boot 4) | Chủ động chọn bản ổn định mới nhất (xác nhận trên Maven Central) thay vì bản sẽ phải migrate sau |
| Spring Data JPA | `spring-boot-starter-jdbc` khắp nơi | Dữ liệu của KPA (wiki + revision, link kiểu graph, learner memory) quan hệ nhiều hơn fcourt; JPA an toàn hơn SQL tay cho 5 người |
| JWKS không qua mạng | `auth-service` riêng; `gateway-service` fetch JWKS qua HTTP | `services/core` tự phát hành và tự verify JWT người dùng — không có auth-service riêng để gọi. Vẫn ký/verify bằng key pair local, nhưng vẫn publish `/.well-known/jwks.json` vì `services/ai` verify token nội bộ của core *là* quan hệ hai service thật, giống gateway/auth của fcourt |
| Một hình dạng lỗi cho cả hai backend | 13 service của fcourt không thống nhất cách implement exception handler — đã check, không khớp nhau | `apps/web` cần một đường xử lý lỗi dù backend nào trả lời; sự không nhất quán của fcourt là lỗ hổng cần tránh lặp lại ở hai ngôn ngữ, không phải convention để copy |

## Error code: enum `ErrorCode`, không chỉ message string trong ProblemDetail

**Quyết định**: `common/error/ErrorCode` là một enum trung tâm (httpStatus, `code` máy đọc được,
message template), ném qua `DomainException`. Handler gắn `code` vào `ProblemDetail` như một
extension property (`problem.setProperty("code", ...)`) — hình dạng RFC 7807 không đổi, chỉ thêm
một field để frontend switch theo, thay vì parse chuỗi `detail`.

**Vì sao**: đọc được từ `ErrorEnum` của `BRO73/BE` (một enum trung tâm: httpStatus + code +
message template, ném qua exception riêng) — một chuỗi `detail` đơn thuần không an toàn để
frontend switch theo (có thể đổi câu chữ mà không tính là breaking change; code thì không).
`facility-service` của fcourt-backend cũng làm tương đương
(`problem.setProperty("code", "BOOKING_CONFLICT")`) — xác nhận đây là pattern nên chuẩn hóa thay
vì bịa cách thứ ba. Một enum chung (không phải mỗi module một enum) vì cả hai dự án tham chiếu
đều làm vậy, và cho một chỗ duy nhất để xem hết mọi error code đang có.

## Lombok + MapStruct

**Quyết định**: thêm vào `services/core` — Lombok (`@Builder`,…) cho DTO/value object, MapStruct
cho mapping entity ⇄ DTO. `maven-compiler-plugin` có `annotationProcessorPaths` tường minh
(lombok → `lombok-mapstruct-binding` → `mapstruct-processor`, đúng thứ tự này) để hai annotation
processor không âm thầm không thấy code sinh ra của nhau — lỗi hay gặp khi thêm cả hai mà không
cấu hình thứ tự. Đã verify bằng test thật (`MapperToolchainTest`) build object `@Builder` của
Lombok rồi map bằng mapper MapStruct sinh ra, không chỉ check dependency resolve được.

**Vì sao**: khớp convention của `BRO73/BE` (`@Getter @Setter @Builder` xuyên suốt). `services/ai`
không cần thêm gì tương đương — Python không cần lib mapper/builder riêng, Pydantic đã có
validation qua constructor và `.model_copy(update=...)` cho cùng mục đích.

## Đường dẫn cài shadcn/ui

**Quyết định**: output CLI thật của `shadcn/ui` nằm ở `apps/web/src/components/ui/`, config ở
`components.json`, utils ở `src/lib/utils.ts` — đúng convention mặc định của tool.

**Vì sao**: `fcourt-web` có file *đặt tên* như component shadcn/ui nhưng chưa bao giờ setup qua
CLI thật (không có `components.json`, Radix còn không có trong `package.json` — đã check) — các
file đó bị loại khỏi TypeScript build của chính nó. Ở đây chạy CLI thật
(`npx shadcn@latest init`) thay vì lặp lại setup dở dang đó.

## Vị trí API contract (cho S04, Sprint 1)

**Quyết định**: `docs/api/{core,ai}.openapi.yaml` (hoặc do springdoc sinh ra, xem dưới) và
`docs/api/events.schema.json`. TypeScript client sinh ra cho `apps/web` nằm ở
`apps/web/src/lib/api-client/` và **không commit** (gitignore) — sinh lại lúc dev/build.

**Vì sao không commit client**: client sinh sẵn mà commit có thể cũ nếu ai đó sửa API mà quên sinh
lại — code vẫn compile theo contract cũ và fail âm thầm lúc runtime thay vì lúc build. Sinh lại
mỗi lần `npm run dev`/build làm loại bug này không thể xảy ra.

**Cải tiến so với kế hoạch gốc**: `services/core` có springdoc-openapi, sinh OpenAPI spec từ chính
code controller tại `/v3/api-docs` — đây là "code-first", không phải "contract-first" như phác
thảo ban đầu. Đây là cải tiến chủ động: file YAML viết tay có thể lệch khỏi endpoint thật, file
sinh ra thì không.

## Quy tắc git

**Quyết định**: commit message và PR title theo `type(scope): description`
(`type` ∈ `feat`/`fix`/`docs`/`refactor`/`test`/`chore`, `scope` bắt buộc = service/khu vực,
không gộp scope). Tên branch `<name>/<type>-<topic>`. Tham chiếu Jira nằm trong body
(`Refs: SCRUM-XXX`), không ở subject. Không có dòng attribution AI trong commit/PR. Xem
`CLAUDE.md` (không commit — chỉ local) để biết bản thực thi đầy đủ.

**Vì sao**: khớp với rule contribution của chính `fcourt-backend` (cùng format
`type(scope): description`, cùng ý tưởng một commit một scope) thay vì bịa convention khác team
phải học lại.

## Đặt tên file trong `docs/`: lowercase kebab-case

**Quyết định**: mọi file trong `docs/` viết thường kebab-case (`coding-rules.md`,
`qa-citation.md`), đặt tên theo nội dung, không theo mã Jira (`qa-citation.md`, không phải
`s08-flow2.md`). Chỉ các file GitHub bắt buộc đúng tên/hoa thường (`README.md`, `CLAUDE.md`,
`LICENSE`, `CODEOWNERS`, `PULL_REQUEST_TEMPLATE.md`) được miễn. Xem `CLAUDE.md` để biết bản thực
thi đầy đủ.

**Vì sao**: chính text của task Jira Sprint 0 cũng không nhất quán — S07 viết output của nó là
`docs/CODING_RULES.md`, trong khi mọi task khác (S02 `hld.md`, S03 `db/`, S08 `lld/`, S13a-e
`ui/*.md`, S11/S12 `research/*.md`) đã viết thường sẵn. Thay vì mang sự không nhất quán đó vào
repo, chọn convention mà đa số task đã dùng và áp dụng khắp nơi, kể cả file của S07 khi nó xong.

## Không gian `docs/`: knowledge vs. work

**Quyết định**: `docs/` chia hai loại. **Knowledge docs** (`hld.md`, `db/`, `lld/`,
`coding-rules.md`, `ui/`, `research/`, `api/`) là tài liệu tham khảo lâu dài, là **nội dung/sản
phẩm thật** của task (sơ đồ, schema, bộ quy tắc, kết quả nghiên cứu) — đặt tên theo chủ đề, không
theo mã Jira. **Work docs** (`docs/work/`) là bài viết "tại sao tôi làm task này như thế này" cho
người review — gồm quyết định lúc làm, task-specific, link PR, việc còn mở — tên luôn
`<jira-key>-<slug>.md` (ví dụ chính file này: `work/scrum-295-monorepo-and-branch-rules.md`). Khi
một quyết định trong work doc trở thành convention dùng chung lâu dài, nó được rút ra và ghi vào
knowledge doc tương ứng; work doc chỉ link sang.

**Vì sao**: Jira có trạng thái task và tiêu chí nghiệm thu, nhưng không có chỗ ghi dài hơi "tại
sao tôi quyết định làm thế này" cho người review xem — hiện đang rải rác trong PR description và
commit message, sau này không tìm lại theo chủ đề được. Một work doc riêng, tên nhất quán theo mã
Jira, cho cả team một chỗ để tìm câu chuyện của một task, mà không biến phần knowledge của `docs/`
thành nơi chứa những thứ chỉ một task quan tâm.

## GitHub repo

**Quyết định**: repo public dưới org `KnowPathAI`, branch protection trên `main` (bắt buộc PR +
1 approval, không force-push, không xóa, áp dụng cả cho admin) và một ruleset áp sẵn cho `dev` để
nó được bảo vệ ngay khi vừa tạo.

**Vì sao public**: API branch-protection của GitHub (bắt buộc review trước khi merge) là tính
năng trả phí trên repo private theo gói của org này; miễn phí trên repo public. Ràng buộc của
chính đồ án (không có secret thật trong repo — đã kiểm tra trước khi đổi visibility) khiến public
là đánh đổi chấp nhận được để có branch protection thật, thay vì trông chờ mọi người tự nhớ không
push thẳng `main`.

## Còn mở

- Cấp quyền `push` cho 4 thành viên còn lại (Minh, Khoa, Hải Đăng, Tuấn) — bị chặn bởi permission
  classifier của Claude Code, cần làm thủ công qua GitHub Settings → Collaborators.
- `docs/coding-rules.md` (S07) chưa tồn tại, chỉ mới được tham chiếu.
