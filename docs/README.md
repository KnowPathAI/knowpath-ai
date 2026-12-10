# docs

This is the team's docs space, split into two kinds — see `../CLAUDE.md` for the enforced rule.

## Knowledge docs (this folder, durable, named by topic)

Reference material that outlives the task that created it — no Jira code in the name, lowercase
kebab-case, found by what it's about:

- `decisions.md` — why S01's repo/package structure, git conventions, and tooling choices are
  what they are (read this before changing any of them)
- `hld.md` — High-level design (task S02, owner: Nguyên)
- `lld/` — Low-level design per flow (task S08, owner: Nguyên, template + a few core flows first)
- `db/` — ER diagram, migrations reference (task S03, owner: Minh)
- `coding-rules.md` — coding conventions, linting (task S07, owner: Nguyên)
- `ui/` — mock UI flow write-ups (task S13a–e)
- `research/` — slide/video (S11) and memory/Feynman (S12) research reports
- `api/` — API contract reference (S04, Sprint 1)

## Work docs (`work/`, one per task, named by Jira code)

The write-up for one Jira task: what was actually done, task-specific decisions that don't
belong in a knowledge doc, links to the PR(s), what's still open. Filename is always
`<JIRA-KEY>-<short-slug>.md` — e.g. `work/scrum-295-monorepo-and-branch-rules.md`. If a task's
work changes something durable (a convention, an architecture call), that goes in the matching
knowledge doc instead, and the work doc just links to it.

Files land here as each Sprint 0 task closes.
