# infra

Local environment (`docker-compose.yml`, task S04): PostgreSQL, OpenSearch, Redis, RabbitMQ, MinIO,
Ollama (optional profile).

CI/CD (`.github/workflows/`, task S06) and later cloud IaC (AWS, Sprint 1+) also live here.

`cp .env.example .env` before running `docker compose up` — `.env.example` is added in task S04.
