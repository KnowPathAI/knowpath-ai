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

Every module calls models through this gateway and never a vendor SDK or URL directly.

```python
from app.common.gateway import ChatMessage, ChatRequest, get_gateway

result = await get_gateway().chat(
    ChatRequest(messages=[ChatMessage(role="user", content="hi")], user_id=uid, workspace_id=wid)
)
```

| Operation | Request | Result |
|---|---|---|
| `chat` | `ChatRequest(messages, model, temperature, max_tokens)` | `ChatResult(text, model, prompt_tokens, completion_tokens)` |
| `embed` | `EmbedRequest(texts, model)` | `EmbedResult(vectors, model)`, same order as `texts` |
| `rerank` | `RerankRequest(query, documents, top_n, model)` | `RerankResult(hits, model)`, best first |

Every request also takes `api_key` (BYOK), `user_id` and `workspace_id`. The two ids go to the hooks only, never to a
vendor. `model` is `"<vendor>/<model>"`; leave it out to use the configured default. `api_key` requires `model`,
because a key belongs to one vendor.

Errors are `GatewayError` subclasses with a stable `code`; no library or HTTP exception reaches the caller.

| Error | `code` | When |
|---|---|---|
| `ProviderConfigError` | `llm_config_invalid` | Unknown vendor, missing or rejected key, unknown model (401, 403, 404) |
| `ProviderTimeoutError` | `llm_timeout` | The whole call took longer than `KPA_LLM_TIMEOUT_S` |
| `ProviderError` | `llm_provider_error` | Any other vendor error, or an answer that cannot be read |

### Configuration

| Variable | Default | Meaning |
|---|---|---|
| `KPA_LLM_PROVIDER` | `mock` | `mock` (fixed results, offline) or `litellm` (real models) |
| `KPA_LLM_CHAT_MODEL` | `ollama_chat/qwen3:8b` | Default chat model |
| `KPA_LLM_EMBED_MODEL` | `ollama/bge-m3` | Default model for `embed` and `rerank` |
| `KPA_LLM_API_KEY` / `KPA_LLM_API_BASE` | unset | Key and address for the chat model's vendor |
| `KPA_LLM_EMBED_API_KEY` / `KPA_LLM_EMBED_API_BASE` | unset | Set when embeddings use another vendor or server |
| `KPA_LLM_TIMEOUT_S` | `30` | Upper limit for one call |

Vendors: `ollama_chat/` (local chat), `ollama/` (local embeddings), `openrouter/`, `gemini/`, `groq/`, `openai/`,
`anthropic/`. Everything except Ollama needs a key. `openai/` with `KPA_LLM_API_BASE` also covers any
OpenAI-compatible server.

### How keys are handled

- A configured key and address are used as a pair, and only for their own vendor.
- A request key is only sent to the vendor's default address, never to `KPA_LLM_API_BASE`. Ollama has no hosted
  default, so it keeps the configured address, also when a request brings a key.
- Vendor variables such as `OPENAI_API_KEY` are not used. If one that redirects requests is set (`OPENAI_BASE_URL`,
  `OPENAI_API_BASE`, ...) and no `KPA_LLM_*_BASE` applies, the call is rejected. `USE_LITELLM_PROXY` is always
  rejected, and so is `OLLAMA_API_KEY` when no key is configured.
- Keys are never logged, shown in errors or kept after the request; LiteLLM's client cache is disabled for keyed
  clients, and its debug logging (which prints prompts) is held at `WARNING`.

### Check against a real model

Calls the vendor, so it may cost money. Set the key in your shell, never in a file in git.

```bash
export KPA_LLM_LIVE=1
export KPA_LLM_API_KEY=...   # not needed for Ollama
export KPA_LLM_CHAT_MODEL=gemini/gemini-3.5-flash-lite
export KPA_LLM_EMBED_MODEL=gemini/gemini-embedding-001
pytest tests/gateway/test_live.py -s
```

Without Docker Compose, a local Ollama can be started with:

```bash
docker run -d --name ollama -p 127.0.0.1:11434:11434 ollama/ollama:0.6.8
docker exec ollama ollama pull qwen3:0.6b && docker exec ollama ollama pull bge-m3
export KPA_LLM_CHAT_MODEL=ollama_chat/qwen3:0.6b
```

All other tests are offline.

### Known limits

- No retry, fallback, streaming or real quota yet; `hooks.py` holds empty async trace and quota hooks.
- `rerank` is cosine similarity over embeddings, not a cross-encoder.
- Long `texts` or `documents` lists are sent in one call; vendors limit the batch size.
- With Ollama, LiteLLM makes two blocking `/api/show` requests after each call, which can stall the service if Ollama
  is slow.
- `EmbedResult` has no token count.

### Add a provider

A vendor LiteLLM already supports is one line in `vendors.py` (with the variables that can change its address).
Anything else is a class in `providers/` following `LLMProvider` in `providers/base.py`, plus a value of `provider`
in `config.py` and a branch in `factory.py`. Test it offline.

### Layout

| File | Holds |
|---|---|
| `gateway.py`, `factory.py` | Facade with hooks; building it from settings |
| `types.py`, `errors.py`, `hooks.py`, `config.py` | The contract callers see, and settings |
| `vendors.py` | Allowed vendors |
| `providers/` | `mock`, `litellm_provider`, key routing (`endpoint`), response checks (`parsing`) |
