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

Each top-level folder has its own `README.md` with specifics.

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

Read [`docs/rules/working-rules.md`](docs/rules/working-rules.md) before your first task. Team docs are in Vietnamese;
READMEs and code are in English.

| Need | Read |
|---|---|
| Code rules, lint, commits, branches | [`docs/rules/coding-rules.md`](docs/rules/coding-rules.md) |
| How a Jira task runs: reviewer, evidence, merge | [`docs/rules/working-rules.md`](docs/rules/working-rules.md) |
| Who owns which module | [`docs/rules/module-owners.md`](docs/rules/module-owners.md) |
| Writing the work doc for a task | [`docs/rules/work-doc-guide.md`](docs/rules/work-doc-guide.md) |
| What the Discord bots post and who they ping | [`docs/rules/discord-notifications.md`](docs/rules/discord-notifications.md) |
| Working with AI agents: the flow of a task, specs, hard rules | [`docs/rules/ai-workflow.md`](docs/rules/ai-workflow.md) (Vietnamese), short version for agents in [`AGENTS.md`](AGENTS.md) |
| What each module decided and the spec of each task | [`docs/modules/`](docs/modules/README.md) |

In short:

- Branch off `dev` and open a PR into `dev` using `.github/PULL_REQUEST_TEMPLATE.md`. `main` only takes merges from `dev`.
- `dev` and `main` are protected: no direct pushes, at least 1 approval; PRs into `dev` must be up to date with `dev`.
- A task moves to In Review only with one Reviewer and its Evidence filled in on Jira.

## Working with AI

The team uses AI coding agents (mostly Claude Code). Agents read `AGENTS.md` (Claude Code reaches it through `CLAUDE.md`).
The person owns the spec and decides when a task is done; the agent asks, builds, checks and reports honestly.

| Where | What |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Rules and flow for agents, short |
| [`docs/rules/ai-workflow.md`](docs/rules/ai-workflow.md) | Full guide for people: first-time setup, the steps of a task, when an agent must stop and ask |
| `docs/modules/<module>/` | Module doc (lasting decisions) and one spec file per task |
| `.agents/skills/`, `.claude/skills/` | Team skills: `spec-interview` (ask before coding), `encode-invariant` (turn a written rule into an automatic check) |
| `CLAUDE.local.md`, `.claude/settings.local.json` | Your own notes and settings; git-ignored |
