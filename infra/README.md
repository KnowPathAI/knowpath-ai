# infra

Local environment (`docker-compose.yml`, task S04): PostgreSQL, OpenSearch, Redis, RabbitMQ, MinIO,
Ollama (optional profile).

CI/CD workflows live in `.github/workflows/`, not here. Cloud IaC (AWS, Sprint 1+) will live here.

`cp .env.example .env` before running `docker compose up` — `.env.example` is added in task S04.
