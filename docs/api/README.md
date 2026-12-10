# docs/api

API contract (task S04, Sprint 1):

- `core.openapi.yaml` — Spring Boot ⇄ web (public API)
- `ai.openapi.yaml` — Spring Boot ⇄ FastAPI (internal API, carries the internal auth token — see
  `services/core/common/security` and `services/ai/app/common`)
- `events.schema.json` — RabbitMQ message schemas

The TypeScript client for `apps/web` is **generated at build/dev time** from `core.openapi.yaml`,
not committed — see `apps/web/src/lib/api-client/` (git-ignored) and the `predev`/`prebuild` script
once S04 lands. This keeps the client from silently going stale if someone edits the spec and
forgets to regenerate.
