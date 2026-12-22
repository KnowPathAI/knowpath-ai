# AGENTS.md

Entry point for AI coding agents (Claude Code, Codex and others) working in this repo. The full guide for people
is `docs/rules/ai-workflow.md` (Vietnamese). Keep this file short: link to docs, do not copy them.

## How to work here

- Start from the requested outcome. The repo is the source of truth: `docs/README.md` is the map, `docs/rules/` holds
  the rules, `docs/specs/<module>/` holds what each module decided and the spec of each task.
- Stay inside the requested scope. Reading does not authorize editing, starting services or installing tools.
- Before building a feature or changing behavior, find the task spec `docs/specs/<module>/<jira-key>-<slug>.md`.
  If there is none, offer the `spec-interview` skill: first ask whether the person wants it and at which depth.
- Small task with a clear scope: lean flow (describe the requirement, implement, run the relevant checks, report), no spec needed;
  permission, data or architecture changes still need clarifying. If the person already stated the goal or review level, use it; do not ask a menu again.
- Stop and ask, and write the question under "Câu hỏi còn mở" in the spec, when: roles or permissions are unclear,
  a new library is needed, business behavior is unclear, or important docs would be deleted. Do not invent policy;
  a configurable default is not a decision. A minor open question may stay if the spec names who must answer it and the PR
  Verification section lists it as not verified.
- Check that a command, fixture or access exists before relying on it. Report what is unavailable instead of faking a result.
- When you finish, report to the person: what matches the spec, what differs (extra or missing), what you ran, and what
  you could not run or verify. Then wait for their check. Work is not done without this report.
- If code is missing or differs from the spec, report the gap and wait for the owner to decide: fix the code or change the requirement.
  Never drop or weaken acceptance criteria to match the code. If Jira, spec and module doc contradict, state it for the owner to settle, then sync the docs.
- After review feedback, change only what was asked. If you see a larger improvement, say so and let the person decide.
- A lasting decision goes into `docs/specs/<module>/README.md` in the same PR as the code, not only in chat.
- If the same agent mistake happens twice, propose one line for this file in a PR.

## When the person confirms the task is done

First ask once, in one sentence: "Bạn xác nhận push, mở PR và chuyển In Review chứ?" (a phrase like "xong rồi, giờ sửa tiếp test" is not a go-ahead) and wait for a clear yes. Then do these in order: write the work doc `docs/work/<jira-key>-<slug>.md` (short: link the spec, results, open items; no PR link, no copied decisions) for the person to read, commit (small commits, one scope each), push, open the PR into
`dev` with every section of `.github/PULL_REQUEST_TEMPLATE.md` filled (Reviewer assigned from the Jira Reviewer field),
write the PR link into the Jira **Evidence** field, then move the task to
**In Review**. Jira blocks In Review without Evidence and Reviewer (`docs/rules/working-rules.md` section 5.2).
Never move a task to Done: the Reviewer's approval and the PR merge decide that. A task that needs several PRs is split into
Jira subtasks, one PR each; run this list once per subtask. After "Request changes", the person moves the task back to In Progress;
fix only what was raised, update the spec if the requirement changed, and never resolve the reviewer's comments yourself.

## Hard rules

- Commit message: `type(scope): description`; `type` is feat, fix, docs, refactor, test or chore; `scope` is core, ai, web,
  infra, docs, repo, evals or prompts, one scope per commit. Jira goes in the body as `Refs: SCRUM-XXX`.
- No AI attribution lines in commits, PR descriptions or review comments (no `Co-Authored-By`, no "Generated with ...").
  AI use is declared in the PR template section "AI assistance".
- Edit `.env.example` only; never edit `.env` or key files (a hook blocks it). Never commit or push secrets or anything
  security related. If one leaks, tell the team at once and rotate it.
- Never edit a Flyway migration that is already merged; add a new one. Migrations exist only in `services/core`.
- `services/ai` never connects to PostgreSQL and never calls back into `core`.
- Never force-push `dev`, `main` or a shared work branch. Never bypass hooks (`--no-verify`).
- Commit, push, open a PR and change Jira only when the person asks.
- Branch `<name>/<type>-<topic>`; PR title uses the commit format; files under `docs/` are lowercase kebab-case and
  team docs are Vietnamese.

## Repo map and checks

| Path | What | Check before saying done |
|---|---|---|
| `services/core` | Spring Boot, the only service that writes PostgreSQL | `./mvnw verify` (format fix: `./mvnw spotless:apply`) |
| `services/ai` | FastAPI: parsing, retrieval, chat, wiki agent, generation | `ruff format . && ruff check . && mypy app && pytest` |
| `apps/web` | React app, talks to `core` only (read `docs/ui/design-system.md` before UI work) | `npm run format && npm run lint && npm test && npm run build` |
| `docs`, `prompts`, `evals`, `infra` | Docs, versioned prompts, eval data, Compose and CI | Follow the matching rule in `docs/rules/` |

Code rules: `docs/rules/coding-rules.md`. Task, review and merge rules: `docs/rules/working-rules.md`.
Skills in `.agents/skills/` (mirrored in `.claude/skills/`): `spec-interview`, `review-task`, `encode-invariant`.
