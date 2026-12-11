# Quy tắc coding

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S07: rules] https://bro73.atlassian.net/browse/SCRUM-301 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh, Hải Đăng |
| Version hiện tại | 1 |

| Version | Người làm docs | Thay đổi |
|---|---|---|
| 1 | Từ Phúc Nguyên | Bản đầu |

Quy tắc ngắn gọn, kiểm tra được bằng máy là chính. Phần nào có công cụ tự kiểm tra thì ghi lệnh,
phần còn lại là quy ước để reviewer đối chiếu.

## 1. Công cụ kiểm tra tự động

| Tầng | Format | Lint / kiểm tra kiểu | Test | Lệnh |
|---|---|---|---|---|
| `services/core` (Java 21) | Spotless + palantir-java-format | Chưa có linter riêng (compiler + Spotless) | JUnit 5 | `./mvnw verify` (format check + test) |
| `services/ai` (Python 3.12) | `ruff format` | `ruff check`, `mypy --strict` | pytest | `ruff format . && ruff check . && mypy app && pytest` |
| `apps/web` (TS) | Prettier | oxlint, `tsc -b` | Vitest | `npm run format && npm run lint && npm test` |

Sửa format tự động: `./mvnw spotless:apply` (core), `ruff format .` (ai), `npm run format` (web).

### 1.1. Git hook (pre-commit)

Dùng [lefthook](https://github.com/evilmartians/lefthook), cấu hình ở `lefthook.yml`. Cài một lần ở
thư mục gốc repo:

```bash
npm install     # tự chạy lefthook install, gắn hook vào .git
```

Mỗi lần commit, hook kiểm tra file đã stage của từng tầng (chỉ chạy tầng có file thay đổi).
Hook `ai-lint` cần `ruff` đã cài (`pip install -e ".[dev]"` trong `services/ai`). CI (S06) chạy lại
đúng các kiểm tra này trên toàn repo, nên không bỏ qua hook bằng `--no-verify`.

## 2. Quy ước chung

| Mục | Quy tắc |
|---|---|
| Ngôn ngữ trong code | Tên biến, hàm, class, comment: tiếng Anh |
| Comment | Chỉ viết khi giải thích *tại sao* (ràng buộc ẩn, workaround). Không mô tả code đang làm gì |
| Xuống dòng | LF (`.gitattributes`, `.editorconfig`) |
| Secret | Không commit `.env`, key, token. Chỉ commit `.env.example` |
| Commit | `type(scope): description`, `type` ∈ feat/fix/docs/refactor/test/chore, scope bắt buộc (`core`, `ai`, `web`, `infra`, `docs`, `repo`), mỗi commit một scope. Jira ghi ở body: `Refs: SCRUM-XXX` |
| Branch | `<tên>/<type>-<chủ-đề>`, ví dụ `nguyentp/feat-scaffold-monorepo` |
| Kích thước PR | Dưới 400 dòng thay đổi (không tính file sinh tự động, lockfile, format thuần). Lớn hơn thì tách theo scope hoặc theo tầng |
| Test | Code nghiệp vụ mới phải có test. Sửa bug phải có test tái hiện bug |
| Docs | Đặt tên và phân loại theo [docs/README.md](README.md) |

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
```

### 3.2. Layering

| Tầng | Được làm | Không được làm |
|---|---|---|
| Controller | Validate input (`@Valid`), gọi **một** service, trả DTO | Chứa nghiệp vụ, gọi repository, trả entity |
| Service | Nghiệp vụ, `@Transactional`, ném `DomainException` | Biết về HTTP (`HttpServletRequest`, `ResponseEntity`) |
| Repository | Truy vấn dữ liệu | Chứa nghiệp vụ |
| Module khác | Gọi qua **service** của module đó | Gọi thẳng repository hoặc entity của module khác |

Mỗi bảng chỉ một module được ghi (xem S03). Module cần dữ liệu của module khác thì gọi service của nó.

### 3.3. Đặt tên và dùng Lombok/MapStruct

- Class `PascalCase`, method/biến `camelCase`, hằng `UPPER_SNAKE_CASE`, package chữ thường.
- DTO: `XxxRequest`, `XxxResponse` (dùng `record` hoặc Lombok `@Builder` khi có nhiều field).
- Lombok cho DTO/value object (`@Builder`, `@Getter`). Không đặt `@Data` lên JPA entity.
- Mapping entity ⇄ DTO bằng MapStruct, không map tay trong service.

### 3.4. Lỗi

Mọi lỗi nghiệp vụ ném `DomainException` mang một `ErrorCode` (`common/error/ErrorCode`).
`GlobalExceptionHandler` đổi thành `ProblemDetail` (RFC 7807) có thêm field `code`. Không tự bắt
exception rồi trả JSON riêng trong controller. Thêm mã lỗi mới: thêm một dòng vào `ErrorCode`.

```java
throw DomainException.notFound("Workspace");            // 404, code = "not_found"
throw new DomainException(ErrorCode.CONFLICT, "Name already used");
```

### 3.5. Cấu hình và logging

- Cấu hình trong `application.yml` dạng `${BIEN_MOI_TRUONG:giá-trị-dev}`. Không tách theo profile.
- Log bằng SLF4J (`LoggerFactory.getLogger`). Không `System.out`, không log token, mật khẩu, nội dung tài liệu người dùng.
- `log.error` chỉ cho lỗi bất ngờ (kèm exception). Lỗi nghiệp vụ dự kiến không log ở mức error.

## 4. `services/ai` (FastAPI)

### 4.1. Cấu trúc

```
app/
  common/                  auth (verify token nội bộ), config, errors, gateway (LLM)
  modules/<domain>/
    router.py              endpoint FastAPI, chỉ validate và gọi service
    service.py             logic nghiệp vụ
    schemas.py             Pydantic model request/response
```

### 4.2. Quy tắc

| Mục | Quy tắc |
|---|---|
| Tên | `snake_case` cho hàm/biến/module, `PascalCase` cho class |
| Kiểu | Type hint đầy đủ; `mypy --strict` phải qua |
| Async | Endpoint và I/O dùng `async def`; không gọi code blocking trong event loop |
| Gọi LLM | Chỉ qua `app/common/gateway`, không gọi SDK nhà cung cấp trực tiếp trong module |
| Gọi core | Qua API của `services/core`, không đọc/ghi database nghiệp vụ trực tiếp |
| Lỗi | Ném `ProblemDetailError`; handler trả `application/problem+json` cùng hình dạng với core |
| Cấu hình | `Settings` (pydantic-settings), biến môi trường tiền tố `KPA_` |
| Logging | Module `logging`, không `print`. Không log token hoặc nội dung tài liệu |

## 5. `apps/web` (React + TypeScript)

| Mục | Quy tắc |
|---|---|
| Cấu trúc | `features/<domain>/` cho từng domain; `lib/`, `context/`, `app/` cho phần dùng chung |
| Tên file | Component `PascalCase.tsx` trong `features/`, còn lại `kebab-case.ts(x)` |
| Component | Function component, một component chính mỗi file, props có kiểu rõ ràng |
| Gọi API | Qua axios client ở `lib/http`, đọc dữ liệu bằng TanStack Query. Không `fetch` rải rác |
| Lỗi API | Dùng `toApiError` (`lib/api-error.ts`), FE chỉ switch theo `code`, không parse `detail` |
| UI | Dùng component shadcn/ui ở `components/ui` (thêm bằng `npx shadcn@latest add`), không tự dựng style riêng |
| Kiểu | `strict` TypeScript; không `any` nếu chưa có lý do ghi bằng comment |
| Test | Vitest + Testing Library, file `*.test.ts(x)` cạnh file được test |

## 6. Định dạng lỗi chung

Cả hai backend trả `application/problem+json`:

```json
{ "status": 404, "title": "Not Found", "detail": "Workspace not found", "code": "not_found" }
```

`status` và `code` là hợp đồng ổn định cho FE; `detail` là câu chữ hiển thị, có thể đổi.

## 7. Việc còn mở

- Ví dụ mẫu chạy qua linter cho đủ các tầng (controller, service, repository, router, component):
  hiện chỉ có code thật trong `common/` và `lib/`; sẽ thêm khi module đầu tiên có code (Sprint 1).
- `services/ai` chưa có test và chưa được chạy trong môi trường phát triển của tác giả; cấu hình
  `ruff`, `mypy`, `pytest` ở `pyproject.toml` chưa được kiểm chứng.
- Hook `ai-lint` yêu cầu cài `ruff` cục bộ.
