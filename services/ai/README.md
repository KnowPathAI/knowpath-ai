# services/ai

AI backend: Python, FastAPI. Document parsing, retrieval, wiki ingest/lint agents, content generation,
learner memory consolidation, MCP server.

Calls out to `services/core` for anything business-owned (accounts, permissions, canonical wiki/revision
storage, quiz/FSRS data, learner memory storage) per the HLD (task S02). Talks to RabbitMQ for background
jobs, OpenSearch for retrieval, and the LLM Gateway stub (task S10) for all LLM calls.

## Package structure (`app/`)

Mirrors `services/core`'s `common/` + `modules/` split, for consistency across the two backends.

```
app/
  common/            internal-token auth (verifies Spring Boot's token), LLM Gateway client
                      (S10), shared error schema, logging/tracing setup. Nothing domain-specific.
  modules/
    retrieval/
    ingestion/
    qa/              grounded Q&A, agent mode
    mcp/
    wiki_agent/      wiki ingest + lint agents (AI side; core owns storage)
    learning/        quiz generation, Feynman grading, FSRS calc (if decided to live here)
    generation/      slide + video
```

Setup instructions land here once S01/S04/S10 are in place.
