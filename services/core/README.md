# services/core

Business backend: Java, Spring Boot. Auth, workspaces, permissions, sharing, learning records (quiz results,
flashcard schedules, study paths), notifications, AI model settings, administration.

Owns the primary data store (PostgreSQL) and is the single writer for business entities per the HLD
(task S02) — `services/ai` reads/writes through its APIs, not the database directly.

## Package structure (`com.kpa.core`)

```
com.kpa.core/
  common/            cross-cutting only: security config, JWT filter, global exception
                      handler, shared DTOs (PageResponse, ApiError). Nothing domain-specific here.
  modules/
    auth/            controller/service/repository/dto/entity for this domain only
    workspace/
    wiki/            core owns wiki + revision writes (HLD decision)
    learning/        quiz/flashcard/FSRS records
    notification/
    admin/
```

Rule (binding, see `docs/CODING_RULES.md` once S07 lands): a new domain gets its own package
under `modules/`, never folded into another domain's package or into `common/`.

Setup instructions land here once S01/S02/S03 are in place.
