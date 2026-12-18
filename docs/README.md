# docs

The team's docs space, in three groups. The file-name rule is in `../AGENTS.md`.

| Group | Location | Purpose |
|---|---|---|
| Team rules | [`rules/`](rules/) | How we code, how we work, who reviews, Discord notifications |
| Knowledge docs | this folder (`hld.md`, `lld/`, `db/`, ...) | Durable reference the whole team reuses |
| Work docs | [`work/`](work/) | Why a task was done the way it was, written for the reviewer |

## Team rules (`rules/`)

| File | Content |
|---|---|
| [`coding-rules.md`](rules/coding-rules.md) | Code conventions, linting, per-layer structure, logging, tests |
| [`working-rules.md`](rules/working-rules.md) | Running a task: Jira statuses, Evidence, Reviewer, merge, Done, due dates |
| [`ai-workflow.md`](rules/ai-workflow.md) | Working with AI agents: steps of a task, specs, when to stop and ask, hard rules |
| [`work-doc-guide.md`](rules/work-doc-guide.md) | How to write a work doc, templates per task type |
| [`module-owners.md`](rules/module-owners.md) | Who owns which module, used to pick reviewers |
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
- `api/`: API contract reference (S04, Sprint 1)
- `modules/`: one folder per module with its module doc and the spec of each task (see [`modules/README.md`](modules/README.md))

## Work docs (`work/`)

One file per task, named `<jira-key>-<short-slug>.md`, e.g. `work/scrum-295-monorepo-and-branch-rules.md`.
If a decision made there becomes a rule the whole team follows, move it into `rules/` or a knowledge doc
instead of leaving it buried in a work doc.

Files land here as each Sprint 0 task closes.
