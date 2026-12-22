# services/core

Business backend: Java, Spring Boot. Auth, workspaces, permissions, sharing, learning records (quiz results,
flashcard schedules, study paths), notifications, AI model settings, administration.

Owns PostgreSQL and its Flyway migrations, and is the single writer for business entities per the
HLD (task S02). Also hosts the MCP gateway and relays chat (SSE) from `services/ai`. `services/ai`
never touches the database and never calls back into core (except to fetch core's JWKS): core pushes
context in, ai returns results, core stores them.

## Package structure (`com.kpa.core`)

```
com.kpa.core/
  common/            cross-cutting only: security (JWT keys, token issuing, JWKS), global exception
                      handler (ProblemDetail), shared DTOs (PageResponse). Nothing domain-specific here.
  ai/                AiEngineClient, the only way modules call services/ai (Sprint 1, not created yet)
  mcp/               MCP gateway (Sprint 1, not created yet)
  modules/
    auth/            controller/service/repository/dto/entity for this domain only
    workspace/
    wiki/            core owns wiki + revision writes (HLD decision)
    learning/        quiz/flashcard/FSRS records
    notification/
    admin/
    (planned: source, job, chat, generation, see docs/specs/README.md)
```

Rule (binding, see `docs/rules/coding-rules.md` section 3.1): a new domain gets its own package
under `modules/`, never folded into another domain's package or into `common/`.

## Run locally

Requires Java 21 (the Maven wrapper downloads Maven itself).

```bash
./mvnw test              # unit tests, no database needed
./mvnw verify            # includes PostgreSQL migration tests via Testcontainers, requires Docker
./mvnw spring-boot:run   # starts on :8080, needs PostgreSQL
```

Starting the app needs PostgreSQL. Defaults (override with env vars, see `application.yml`):
`DB_URL=jdbc:postgresql://localhost:5432/knowpath`, `DB_USERNAME=knowpath`, `DB_PASSWORD=knowpath`.
Start PostgreSQL with [infra/README.md](../../infra/README.md). If database, port or
credentials change, export matching `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` in
the shell running core; `infra/.env` is loaded only by Compose.
Leave `JWT_PRIVATE_KEY`/`JWT_PUBLIC_KEY` empty in dev: a key pair is generated at startup.

Flyway applies [versioned migrations](src/main/resources/db/migration/) at startup.
The [database guide](../../docs/db/design.md) covers the schema and optional local seed.
The seed is separate from Flyway and creates a suspended demo admin with no login credentials.

Once running: `/actuator/health`, `/swagger-ui/index.html`, `/.well-known/jwks.json`.
