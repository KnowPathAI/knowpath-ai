# services/core

Business backend: Java, Spring Boot. Auth, workspaces, permissions, sharing, learning records (quiz results,
flashcard schedules, study paths), notifications, AI model settings, administration.

Owns the primary data store (PostgreSQL) and is the single writer for business entities per the HLD
(task S02) — `services/ai` reads/writes through its APIs, not the database directly.

Setup instructions land here once S01/S02/S03 are in place.
