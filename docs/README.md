# docs

The team's docs space, in four groups.

| Group | Location | Purpose |
|---|---|---|
| Team rules | [`rules/`](rules/) | How we code, how we work, who reviews, Discord notifications |
| Knowledge docs | this folder (`hld.md`, `lld/`, `db/`, ... when they exist) | Durable reference the whole team reuses |
| Specs | [`specs/`](specs/) | Per-module durable decisions and the spec of each task |
| Work docs | [`work/`](work/) | Why a task was done the way it was, written for the reviewer |

## File names

Every file under `docs/` is lowercase kebab-case. Exceptions are files a tool needs in an exact case: `README.md`, `AGENTS.md`, `CLAUDE.md`,
`LICENSE`, `PULL_REQUEST_TEMPLATE.md`. Knowledge docs are named by topic with no Jira code; work docs and specs are named
`<jira-key>-<short-slug>.md`. Source code follows its language's convention; Flyway files follow `V<version>__<description>.sql`.

## Team rules (`rules/`)

| File | Content |
|---|---|
| [`coding-rules.md`](rules/coding-rules.md) | Code conventions, linting, per-layer structure, logging, tests |
| [`working-rules.md`](rules/working-rules.md) | Running a task: Jira statuses, Evidence, Reviewer, merge, Done, due dates |
| [`ai-workflow.md`](rules/ai-workflow.md) | Working with AI agents: steps of a task, specs, when to stop and ask, hard rules |
| [`work-doc-guide.md`](rules/work-doc-guide.md) | How to write a work doc, templates per task type |
| [`module-owners.md`](rules/module-owners.md) | Who owns which code area and module; who to ask for an extra code review |
| [`discord-notifications.md`](rules/discord-notifications.md) | What the Discord bots post, who they ping, how they are configured |
| [`drive-naming.md`](rules/drive-naming.md) | Naming submission documents on the team Drive |

## Knowledge docs (this folder)

Named by topic: no Jira code, lowercase kebab-case. People find them by what they are about, not by task.

- `hld.md`: high-level design (S02); diagrams are exported `.png` images in `hld/`
- [`ci.md`](ci.md): CI jobs, secret scanning, protected merge gate and local verification (S06)
- `lld/`: low-level design per flow (S08)
- [Database design](db/design.md) and [DBML for dbdiagram.io](db/knowpath.dbml) cover the ER diagrams, table ownership, Flyway migrations and local seed (S03).
- `ui/`: mock UI flow write-ups (S13a-e)
- `research/`: slide/video (S11) and memory/Feynman (S12) research reports
- [Sprint 1 research](research/sprint-1/README.md) lists the module worksheets, reviewers, and assessment criteria.
- `api/`: API contract reference (S04, Sprint 1)

## Specs (`specs/`)

One folder per module, each with a `README.md` and the specs of its tasks, named `<jira-key>-<short-slug>.md`. This is the one exception to
"no Jira code in knowledge doc names". See [`specs/README.md`](specs/README.md). Open questions, decisions and verification live in the
spec and the PR; the work doc only links to them.

## Work docs (`work/`)

One file per task, named `<jira-key>-<short-slug>.md`, e.g. `work/scrum-295-monorepo-and-branch-rules.md`.
If a decision made there becomes a rule the whole team follows, move it into `rules/` or a knowledge doc
instead of leaving it buried in a work doc.

Files land here as each Sprint 0 task closes.
