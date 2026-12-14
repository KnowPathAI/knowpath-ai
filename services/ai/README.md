# services/ai

AI backend: Python, FastAPI. Document parsing, retrieval, wiki ingest/lint agents, content generation,
learner memory consolidation, search/ask behind core's MCP gateway.

Internal service: only `services/core` calls it (users never do). Per the HLD (task S02), core pushes
the context in (data, workspace scope, BYOK key) and ai returns results; core stores them. ai never calls
core's business APIs and never touches PostgreSQL. The one exception is fetching core's public key from
its JWKS endpoint to verify the internal token. ai owns OpenSearch and the AI-generated S3 files, receives
`job.*` messages from RabbitMQ and sends `event.*` back, and calls LLMs through the LLM Gateway stub
(task S10).

## Package structure (`app/`)

Mirrors `services/core`'s `common/` + `modules/` split, for consistency across the two backends.

```
app/
  common/            internal-token auth (verifies the token core signs via its JWKS), LLM Gateway client
                      (S10), shared error schema, logging/tracing setup. Nothing domain-specific.
  modules/
    retrieval/
    ingestion/
    qa/              grounded Q&A, agent mode
    mcp/             search + ask for core's MCP gateway (token/permission checks live in core)
    wiki_agent/      wiki ingest + lint agents (AI side; core owns storage)
    learning/        quiz generation, Feynman grading (core owns FSRS schedules + learner state)
    generation/      slide + video
```

## Run locally

Requires Python 3.12+.

```bash
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -e ".[dev]"
uvicorn app.main:app --reload                       # http://localhost:8000/health
```

Settings come from `KPA_*` env vars (see `app/common/config.py`); the JWKS URL
defaults to `services/core` on `localhost:8080`. RabbitMQ, OpenSearch and the LLM Gateway are not wired
yet (tasks S04, S10).
