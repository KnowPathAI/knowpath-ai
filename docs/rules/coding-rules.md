# Quy tắc coding

| Thông tin        | Nội dung                                                      |
| ---------------- | ------------------------------------------------------------- |
| Task             | [KPA S07: rules] https://bro73.atlassian.net/browse/SCRUM-301 |
| Người làm docs   | Từ Phúc Nguyên                                                |
| Người review     | Dương Hồng Minh, Hải Đăng                                     |
| Version hiện tại | 5                                                             |

| Version | Người làm docs | Thay đổi                                                                                                                                      |
| ------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 1       | Từ Phúc Nguyên | Bản đầu                                                                                                                                       |
| 2       | Từ Phúc Nguyên | Thêm: mã lỗi theo module, CI hai tầng, test tích hợp, request id, fail-fast cấu hình, merge squash, migration, thiết kế API, form web         |
| 3       | Từ Phúc Nguyên | Khớp HLD 0.2: `ai` không đụng PostgreSQL nên không có migration; `ai` không gọi ngược core; ghi rõ khóa BYOK chỉ giữ trong bộ nhớ của request |
| 4       | Từ Phúc Nguyên | Tách cách merge: PR vào `dev` chỉ squash, PR `dev` → `main` chỉ merge commit; GitHub chặn cách khác                                           |
| 5       | Từ Phúc Nguyên | Bỏ giới hạn kích thước PR                                                                                                                     |

Phần nào có công cụ tự kiểm tra thì ghi lệnh. Phần còn lại là quy ước để reviewer đối chiếu khi
review code (không chặn bằng máy, để giao hàng nhanh).

## 1. Công cụ kiểm tra tự động

| Tầng                        | Format                          | Lint / kiểm tra kiểu          | Test    | Lệnh                                                  |
| --------------------------- | ------------------------------- | ----------------------------- | ------- | ----------------------------------------------------- |
| `services/core` (Java 21)   | Spotless + palantir-java-format | Compiler + Spotless           | JUnit 5 | `./mvnw verify`                                       |
| `services/ai` (Python 3.12) | `ruff format`                   | `ruff check`, `mypy --strict` | pytest  | `ruff format . && ruff check . && mypy app && pytest` |
| `apps/web` (TS)             | Prettier                        | oxlint, `tsc -b` (strict)     | Vitest  | `npm run format && npm run lint && npm test`          |

Sửa format tự động: `./mvnw spotless:apply` (core), `ruff format .` (ai), `npm run format` (web).

### 1.1. Git hook

Dùng [lefthook](https://github.com/evilmartians/lefthook) (`lefthook.yml`). Cài một lần ở thư mục gốc:

```bash
npm install     # tự chạy lefthook install
```

| Hook         | Kiểm tra                                                                                                                                                                                                                                                                                                 |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pre-commit` | Format và lint file đã stage của từng tầng (chỉ chạy tầng có file đổi). `ai-lint` tìm `ruff` trên `PATH`, trong `services/ai/.venv` hoặc qua `python -m ruff`; không tìm thấy thì commit bị chặn kèm hướng dẫn cài (`python3.12 -m venv .venv && .venv/bin/pip install -e '.[dev]'` trong `services/ai`) |
| `commit-msg` | Dòng đầu đúng `type(scope): description` (`scripts/check-commit-msg.mjs`)                                                                                                                                                                                                                                |

Không bỏ qua hook bằng `--no-verify`.

### 1.2. CI hai tầng (triển khai ở S06)

| Khi nào                             | Chạy gì                                                      | Mục tiêu                                    |
| ----------------------------------- | ------------------------------------------------------------ | ------------------------------------------- |
| PR vào `dev`                        | Format, lint, build, **test đơn vị** (theo thư mục thay đổi) | Vài phút, không làm chậm việc merge         |
| PR vào `main` (chốt đợt cho tester) | Tất cả ở trên + **test tích hợp** + quét secret              | Dưới 10 phút                                |
| Hằng đêm trên `dev`                 | Test tích hợp                                                | Lỗi tích hợp lộ sớm, không dồn đến lúc chốt |

## 2. Quy ước chung

| Mục                 | Quy tắc                                                                                                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ngôn ngữ trong code | Tên biến, hàm, class, comment: tiếng Anh                                                                                                                                                                            |
| Comment             | Chỉ viết khi giải thích _tại sao_ (ràng buộc ẩn, workaround)                                                                                                                                                        |
| Xuống dòng          | LF (`.gitattributes`, `.editorconfig`)                                                                                                                                                                              |
| Secret              | Không commit `.env`, key, token. Chỉ commit `.env.example`                                                                                                                                                          |
| Commit              | `type(scope): description`, `type` ∈ feat/fix/docs/refactor/test/chore, scope bắt buộc (`core`, `ai`, `web`, `infra`, `docs`, `repo`, `evals`, `prompts`), mỗi commit một scope. Jira ghi ở body: `Refs: SCRUM-XXX` |
| Branch              | `<tên>/<type>-<chủ-đề>`, ví dụ `nguyentp/feat-scaffold-monorepo`                                                                                                                                                    |
| Luồng nhánh         | Nhánh làm việc → PR vào `dev` → khi chốt đợt, PR `dev` → `main`                                                                                                                                                     |
| Merge vào `dev`     | Chỉ squash merge (ruleset `protect-dev` chặn cách khác). Tiêu đề PR thành tiêu đề commit, mô tả PR thành nội dung commit, nên tiêu đề PR phải đúng `type(scope): description`                                       |
| Merge vào `main`    | Chỉ merge commit (ruleset `main-merge-commit-only`), chỉ dùng cho PR `dev` → `main`. Squash ở đây làm `main` có commit mà `dev` không có, lần chốt đợt sau bị conflict                                              |
| Test                | Code nghiệp vụ mới phải có test; sửa bug phải có test tái hiện. Mục tiêu coverage code mới từ **70%**, chỉ báo cáo, không chặn PR                                                                                   |
| Review phần chung   | `common/` (core và ai) và file này do Nguyên review (`docs/rules/module-owners.md`)                                                                                                                                 |
| Ranh giới module    | Rule ghi trong doc, không chặn bằng máy; reviewer kiểm tra khi review                                                                                                                                               |
| Docs                | Đặt tên và phân loại theo [docs/README.md](../README.md). Quy tắc làm việc, quy trình Jira (trạng thái, Evidence, Reviewer, merge, Done) xem [working-rules.md](working-rules.md)                                   |

## 3. `services/core` (Spring Boot)

### 3.1. Cấu trúc package

```
com.kpa.core
  common/                  cross-cutting: security, error, dto dùng chung. Không chứa nghiệp vụ
  modules/<domain>/        mỗi domain một package, tự chứa các tầng bên dưới
    <Domain>Controller     HTTP: nhận request, validate, gọi service, trả DTO
    <Domain>Service        nghiệp vụ, transaction
    <Domain>Repository     truy cập dữ liệu (Spring Data JPA)
    dto/                   request/response
    entity/                JPA entity
    <Domain>Mapper         MapStruct: entity <-> dto
    <Domain>ErrorCode      enum mã lỗi của module (xem 3.4)
```

### 3.2. Layering

| Tầng        | Được làm                                                                          | Không được làm                                        |
| ----------- | --------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Controller  | Validate input (`@Valid`), gọi **một** service, trả DTO                           | Chứa nghiệp vụ, gọi repository, trả entity            |
| Service     | Nghiệp vụ, `@Transactional`, ném `DomainException`, kiểm tra quyền theo workspace | Biết về HTTP (`HttpServletRequest`, `ResponseEntity`) |
| Repository  | Truy vấn dữ liệu                                                                  | Chứa nghiệp vụ                                        |
| Module khác | Gọi qua **service** của module đó                                                 | Gọi thẳng repository hoặc entity của module khác      |

Mỗi bảng chỉ một module được ghi (xem S03). Module cần dữ liệu của module khác thì gọi service của nó.

### 3.3. Đặt tên, Lombok, MapStruct, inject

- Class `PascalCase`, method/biến `camelCase`, hằng `UPPER_SNAKE_CASE`, package chữ thường.
- DTO: `XxxRequest`, `XxxResponse` (dùng `record` hoặc Lombok `@Builder` khi nhiều field).
- Lombok cho DTO/value object (`@Builder`, `@Getter`). Không đặt `@Data` lên JPA entity.
- Mapping entity ⇄ DTO bằng MapStruct, không map tay trong service.
- Chỉ **constructor injection** (dùng `@RequiredArgsConstructor`), cấm `@Autowired` trên field.
- Kết quả "có thể không có" trả `Optional`, không trả `null`.

### 3.4. Lỗi và mã lỗi

Mọi lỗi nghiệp vụ ném `DomainException` mang một `ErrorCode`. `ErrorCode` là **interface**
(`common/error`): `CommonErrorCode` giữ mã chung, mỗi module có một enum riêng implement nó
(`WikiErrorCode`, `AuthErrorCode`…). Mỗi người sửa file enum của module mình nên không conflict.

| Mục               | Quy tắc                                                                         |
| ----------------- | ------------------------------------------------------------------------------- |
| Giá trị `code()`  | `snake_case` chữ thường, có tiền tố module cho mã riêng (`wiki_page_not_found`) |
| Dùng chung với ai | Mã lỗi mà FE cần xử lý như nhau cho cả hai backend ghi ở `docs/api/`            |
| Cấm               | Tự bắt exception rồi trả JSON riêng trong controller                            |

```java
throw DomainException.notFound("Workspace");                        // 404, code = "not_found"
throw new DomainException(CommonErrorCode.CONFLICT, "Name already used");
```

### 3.5. Cấu hình

- `application.yml` dạng `${BIEN_MOI_TRUONG:giá-trị-dev}`. Không tách file theo profile.
- Biến `KPA_ENV` (`dev` mặc định). Khi `KPA_ENV=prod` mà thiếu `DB_PASSWORD`, `JWT_PRIVATE_KEY`,
  `JWT_PUBLIC_KEY` thì ứng dụng **từ chối khởi động**, không chạy bằng mật khẩu hay key dev.

### 3.6. Logging và request id

- SLF4J (`LoggerFactory.getLogger`). Không `System.out`.
- Không log token, mật khẩu, nội dung tài liệu người dùng.
- `log.error` chỉ cho lỗi bất ngờ (kèm exception); lỗi nghiệp vụ dự kiến không log mức error.
- Mỗi request có `request_id`: lấy từ header `X-Request-Id` hoặc tự sinh, đưa vào log (MDC), trả lại
  trong response header và truyền sang `services/ai` qua cùng header.

### 3.7. Phân quyền

- Mặc định mọi endpoint phải đăng nhập; endpoint công khai phải liệt kê rõ trong `SecurityConfiguration`.
- Kiểm tra quyền theo workspace ở **tầng service**, không tin dữ liệu client gửi lên.

### 3.8. API

| Mục       | Quy tắc                                                             |
| --------- | ------------------------------------------------------------------- |
| Đường dẫn | `/api/v1/<tài-nguyên-số-nhiều-kebab-case>`, không động từ trong URL |
| Hành động | Dùng GET/POST/PUT/PATCH/DELETE đúng nghĩa                           |
| Danh sách | Luôn phân trang, trả `PageResponse`                                 |
| Lỗi       | `application/problem+json` (mục 6)                                  |

### 3.9. Database migration (Flyway)

- Tên file `V<số>__<mô_tả>.sql`; mỗi migration một việc.
- **Không sửa migration đã merge**; sai thì thêm migration mới.
- Mỗi bảng chỉ module sở hữu được ghi.
- **Migration chỉ tồn tại ở `services/core`.** `services/ai` không có PostgreSQL nên không có migration; chỉ core được ghi PostgreSQL (HLD mục 1, quyết định 3). Index OpenSearch do `ai` tự quản, không dùng Flyway.

### 3.10. Test

| Loại              | Dùng cho                                                       | Quy tắc                                                                           |
| ----------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Đơn vị (mặc định) | Logic nghiệp vụ, mapper                                        | JUnit + Mockito, không cần database, chạy mọi commit                              |
| Tích hợp (`*IT`)  | Câu truy vấn tự viết ở repository, migration, luồng phân quyền | Testcontainers PostgreSQL, **cấm H2**, chạy ở `verify`/CI tầng `main` và hằng đêm |

Để test tích hợp nhanh: dùng chung **một** container PostgreSQL cho cả lần chạy, bật chạy song song
của JUnit, dùng test slice (`@DataJpaTest`) thay vì `@SpringBootTest` khi không cần cả ứng dụng.

## 4. `services/ai` (FastAPI)

### 4.1. Cấu trúc

```
app/
  common/                  auth (verify token nội bộ của core), config, errors, gateway (LLM)
  modules/<domain>/
    router.py              endpoint FastAPI, chỉ validate và gọi service
    service.py             logic nghiệp vụ
    schemas.py             Pydantic model request/response
```

### 4.2. Quy tắc

| Mục       | Quy tắc                                                                                                                                                        |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tên       | `snake_case` cho hàm/biến/module, `PascalCase` cho class                                                                                                       |
| Kiểu      | Type hint đầy đủ; `mypy --strict` phải qua                                                                                                                     |
| Async     | Endpoint và I/O dùng `async def`; không gọi code blocking trong event loop                                                                                     |
| Gọi LLM   | Chỉ qua `app/common/gateway`, không gọi SDK nhà cung cấp trực tiếp                                                                                             |
| Gọi core  | **Không gọi ngược core.** Ngữ cảnh do core gửi kèm request; kết quả trả qua response REST hoặc `event.*` trên RabbitMQ. Không có kết nối PostgreSQL trong `ai` |
| Khóa BYOK | Nhận kèm từng request từ core, chỉ giữ trong bộ nhớ của request; không log, không lưu                                                                          |
| Lỗi       | Ném `ProblemDetailError(status_code, code, title, detail)`; `code` `snake_case`, dùng chung bảng mã với core                                                   |
| Cấu hình  | `Settings` (pydantic-settings), biến `KPA_*`; `KPA_ENV=prod` thiếu biến bắt buộc thì không khởi động                                                           |
| Logging   | Module `logging`, không `print`; không log token hay nội dung tài liệu; đưa `X-Request-Id` (nhận từ core) vào log và gắn vào `event.*` phát ra                 |
| Test      | pytest; test chạm ngoài (OpenSearch, RabbitMQ, LLM) dùng fake hoặc container, không gọi dịch vụ thật                                                           |

## 5. `apps/web` (React + TypeScript)

| Mục       | Quy tắc                                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------ |
| Cấu trúc  | `features/<domain>/` cho từng domain; `lib/`, `context/`, `app/` cho phần dùng chung                   |
| Tên file  | Component `PascalCase.tsx` trong `features/`, còn lại `kebab-case.ts(x)`                               |
| Component | Function component, một component chính mỗi file, props có kiểu rõ ràng                                |
| Gọi API   | Qua axios client ở `lib/http`; dữ liệu từ server giữ trong TanStack Query, không copy sang state riêng |
| Lỗi API   | Dùng `toApiError` (`lib/api-error.ts`); FE switch theo `code`, không parse `detail`                    |
| Form      | `react-hook-form` + `zod`; kiểu TypeScript suy ra từ schema `zod`                                      |
| UI        | Dùng shadcn/ui ở `components/ui` (thêm bằng `npx shadcn@latest add`), không tự dựng style riêng        |
| Kiểu      | `strict` bật trong `tsconfig.app.json`; không `any` nếu chưa ghi lý do bằng comment                    |
| Test      | Vitest + Testing Library, file `*.test.ts(x)` cạnh file được test                                      |

## 6. Định dạng lỗi chung

Cả hai backend trả `application/problem+json`:

```json
{
  "status": 404,
  "title": "Not Found",
  "detail": "Workspace not found",
  "code": "not_found"
}
```

`status` và `code` là hợp đồng ổn định cho FE; `detail` là câu chữ hiển thị, có thể đổi.

## 7. Việc còn mở

| Mục                                   | Trạng thái                |
| ------------------------------------- | ------------------------- |
| Filter `X-Request-Id` ở core và ai    | Mới là rule, chưa có code |
| Fail-fast `KPA_ENV=prod` ở core và ai | Mới là rule, chưa có code |
| CI hai tầng (mục 1.2)                 | Chờ S06                   |
| Bảng mã lỗi dùng chung `docs/api/`    | Tạo cùng S04              |
