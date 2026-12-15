# docs/api

API contract (task S04, Sprint 1):

- `core.openapi.yaml` — web → Spring Boot (public API)
- `ai.openapi.yaml` — Spring Boot → FastAPI (internal API, only core calls it; carries the internal
  token — see `services/core/src/main/java/com/kpa/core/common/security` and
  `services/ai/app/common/auth.py`)
- `events.schema.json` — RabbitMQ message schemas (`job.*` sent by core, `event.*` sent by ai)

The TypeScript client for `apps/web` is generated at build/dev time from `core.openapi.yaml`,
not committed — see `apps/web/src/lib/api-client/` (git-ignored) and the `predev`/`prebuild` script
once S04 lands. This keeps the client from silently going stale if someone edits the spec and
forgets to regenerate.
