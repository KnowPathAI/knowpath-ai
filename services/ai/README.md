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
defaults to `services/core` on `localhost:8080`. RabbitMQ and OpenSearch are not wired yet (task S04).

## LLM Gateway (`app/common/gateway/`)

Every module calls LLMs through one interface and never a vendor SDK or URL directly:

```python
from app.common.gateway import ChatMessage, ChatRequest, get_gateway

result = await get_gateway().chat(ChatRequest(messages=[ChatMessage(role="user", content="hi")]))
```

Operations: `chat`, `embed`, `rerank`. Errors are `GatewayError` subclasses with a stable `code`
(`llm_provider_error`, `llm_timeout`, `llm_config_invalid`); callers never see httpx exceptions.
A per-request BYOK key goes in `ChatRequest.api_key` (and the embed/rerank equivalents); it is never logged.

The provider is chosen only by environment variables:

| Variable | Default | Meaning |
|---|---|---|
| `KPA_LLM_PROVIDER` | `mock` | `mock`, `ollama` or `openai_compat` |
| `KPA_LLM_TIMEOUT_S` | `30` | HTTP timeout for real providers |
| `KPA_LLM_CHAT_MODEL` / `KPA_LLM_EMBED_MODEL` | `qwen3:8b` / `nomic-embed-text` | Default models (a request may override) |
| `KPA_LLM_OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama server |
| `KPA_LLM_OPENAI_BASE_URL` | `https://openrouter.ai/api/v1` | Any OpenAI-compatible API |
| `KPA_LLM_OPENAI_API_KEY` | unset | Key for that API (a per-request key wins) |

Tests use `mock` and need no network. `rerank` on `ollama` and `openai_compat` is cosine similarity over
embeddings. `hooks.py` has empty trace and quota hooks (wired in a later sprint).

### Add an LLM provider

1. Create `app/common/gateway/providers/<name>.py` with a class that has `name`, and async `chat`,
   `embed`, `rerank` taking and returning the types in `types.py` (see `LLMProvider` in `base.py`).
   Use `providers/_http.post_json` so HTTP failures become `ProviderError` / `ProviderTimeoutError`.
2. Add the name to `provider` in `config.py`, plus any settings it needs (`KPA_LLM_*`).
3. Add a branch in `build_gateway()` in `__init__.py`.
4. Test it offline in `tests/gateway/` with `httpx.MockTransport`: success, HTTP error, timeout.
5. Add its env vars to the table above.
