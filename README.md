# KnowPath AI (KPA)

AI learning platform: cited document Q&A, self-maintaining knowledge wikis, and adaptive learning paths.
Capstone Project SP27 · CP_SEP490 · 07/12/2026 – 07/03/2027.

Full spec: `KnowPathAI_PhanCong_Module.docx` (team docs folder, not in this repo).
Jira: project `SCRUM` (team "Bro73"), epic `SCRUM-294` for Sprint 0.

## Structure

| Path | Owner focus | Stack |
|---|---|---|
| `apps/web` | Frontend | React, TypeScript, Tailwind, shadcn/ui |
| `services/core` | Business backend | Java, Spring Boot |
| `services/ai` | AI backend | Python, FastAPI |
| `infra` | Infra, Docker Compose, CI/CD, IaC | Docker, GitHub Actions |
| `evals` | Eval datasets and scripts (retrieval, citation, lint) | — |
| `prompts` | Versioned LLM prompts | — |
| `docs` | HLD, LLD, design, team rules (`docs/rules`) | Markdown |

Each of these folders has its own `README.md` with specifics. `scripts/` (commit-message check, agent hook), `spikes/` (throwaway experiments) and `.agents/` (agent skills) are small support folders.

## Getting started

Prerequisites: Git, Java 21, Node.js ^20.19.0 or >=22.12.0 (required by Vite and Oxlint), Python 3.12+.

```bash
git clone https://github.com/KnowPathAI/knowpath-ai.git
cd knowpath-ai
```

Run each service on its own (details in each folder's README):

| Service | Check it works |
|---|---|
| `apps/web` | `cd apps/web && npm ci && npm test && npm run build` |
| `services/core` | `cd services/core && ./mvnw test` |
| `services/ai` | `cd services/ai && pip install -e ".[dev]" && uvicorn app.main:app --reload`, then `GET /health` |

Starting the full stack with `docker compose up` (PostgreSQL, OpenSearch, Redis, RabbitMQ, MinIO)
is not available yet: `infra/docker-compose.yml` and `infra/.env.example` arrive with task S04
(SCRUM-298). Until then `services/core` can be compiled and tested without a database, but
starting it needs a local PostgreSQL (see `services/core/README.md`).

## Contributing

CI checks formatting, lint, tests, builds and committed secrets. The required
`up-to-date` check passes only when all applicable CI jobs succeed. See the
[CI guide](docs/ci.md) for checks, triggers and local verification commands.

**Read these two before your first task:**

1. [`docs/rules/ai-workflow.md`](docs/rules/ai-workflow.md): how we work with AI agents (specs, asking before coding, reporting when done).
2. [`docs/rules/working-rules.md`](docs/rules/working-rules.md): how a Jira task runs (reviewer, evidence, merge).

Every other rule (code, module owners, work docs, Discord bots) is indexed in [`docs/README.md`](docs/README.md).
Team docs are in Vietnamese; READMEs and code are in English. Agents start from [`AGENTS.md`](AGENTS.md).

In short:

- Branch off `dev` and open a PR into `dev` using `.github/PULL_REQUEST_TEMPLATE.md`. `main` only takes merges from `dev`.
- `dev` and `main` are protected: no direct pushes, every assigned Reviewer approves (GitHub enforces at least 1); PRs into `dev` must be up to date with `dev`.
- A task moves to In Review only with at least one Reviewer and its Evidence filled in on Jira.

## Working with AI

Most of us write code with an AI agent (Claude Code or Codex). Before your first task:

1. Install Claude Code (or Codex) and open it in the repo root; it reads `CLAUDE.md`, which loads [`AGENTS.md`](AGENTS.md).
2. Log in to GitHub CLI so the agent can open PRs: `gh auth login`, then `gh auth status`.
3. Connect the Atlassian connector (Claude Code: `/mcp`, choose Atlassian) with an account that can open `bro73.atlassian.net`, so the agent can write Evidence and move a task to In Review.
4. Tell the agent which Jira task you work on, then follow [`docs/rules/ai-workflow.md`](docs/rules/ai-workflow.md).
