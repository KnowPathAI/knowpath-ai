# SCRUM-295: Monorepo và quy tắc nhánh

**Task:** [KPA S01: repo] Monorepo và quy tắc nhánh — https://bro73.atlassian.net/browse/SCRUM-295
**PR:** https://github.com/KnowPathAI/knowpath-ai/pull/5

## Việc đã làm

- Scaffold repo thật (không phải khung rỗng): `apps/web` (Vite + React 19 + TS), `services/core`
  (Spring Boot 4.2.0), `services/ai` (FastAPI), cộng `infra`, `evals`, `prompts`, `docs`.
- `common/` + `modules/<domain>` cho cả hai backend, mirror bằng `lib/`+`features/` ở `apps/web`.
- Security + lỗi dùng chung: JWT nội bộ (JWKS), `GlobalExceptionHandler` trả `ProblemDetail`
  (RFC 7807) có `code` từ `ErrorCode` enum, Lombok + MapStruct cho DTO/mapper.
- FE: TanStack Query, axios interceptor (refresh-token single-flight), shadcn/ui.
- Git/GitHub: quy tắc commit/branch/PR (`CLAUDE.md`), `CODEOWNERS` theo người thật, repo public,
  branch protection `main` + ruleset cho `dev`.
- Quy tắc đặt tên file cho `docs/` (kebab-case, chia knowledge vs work).

Chi tiết lý do từng quyết định: xem [`../decisions.md`](../decisions.md).

## Còn mở

- Cấp quyền `push` cho 4 thành viên còn lại (Minh, Khoa, Hải Đăng, Tuấn) — bị chặn bởi
  permission classifier của Claude Code, cần làm thủ công qua GitHub Settings → Collaborators.
- `docs/CODING_RULES.md` → `docs/coding-rules.md` (S07) chưa tồn tại, chỉ mới tham chiếu.
