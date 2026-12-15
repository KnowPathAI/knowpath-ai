# docs

This is the team's docs space, split into two kinds — see `../CLAUDE.md` for the enforced rule.

## Knowledge docs (this folder, durable, named by topic)

The actual reference material/deliverable a task produces — reused by the whole team afterward,
not just a record of how it was made. No Jira code in the name, lowercase kebab-case, found by
what it's about:

- `hld.md` — High-level design (task S02, owner: Nguyên)
- `lld/` — Low-level design per flow (task S08, owner: Nguyên, template + a few core flows first)
- `db/` — ER diagram, migrations reference (task S03, owner: Minh)
- `coding-rules.md` — coding conventions, linting (task S07, owner: Nguyên)
- `working-rules.md` — how the team works: one work doc per task, PR scope, doc language (task S07, owner: Nguyên)
- `work-doc-guide.md` — how to write a work doc: templates per task type, writing rules (task S07, owner: Nguyên)
- `ui/` — mock UI flow write-ups (task S13a–e)
- `research/` — slide/video (S11) and memory/Feynman (S12) research reports
- `api/` — API contract reference (S04, Sprint 1)
- `drive-naming.md` — how to name documents on the team Drive (submission docs only)
- `module-owners.md` — who owns which module; use it to pick PR reviewers
- `discord-notifications.md` — what the team gets pinged for on Discord, and how it is configured

## Work docs (`work/`, one per task, named by Jira code)

The "why did I do this task this way" write-up for the reviewer — task-specific decisions made
along the way, links to the PR(s), what's still open. Filename is always
`<jira-key>-<short-slug>.md` — e.g. `work/scrum-295-monorepo-and-branch-rules.md`. If a decision
made here turns into something durable the whole team should follow, pull it out into the
matching knowledge doc instead of leaving it buried in a work doc.

Files land here as each Sprint 0 task closes.
