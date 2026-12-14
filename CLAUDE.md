# CLAUDE.md

Instructions for Claude Code in this repo, shared with the team. This file is a short digest;
the full rules live in `docs/` and win if the two ever differ:
`docs/coding-rules.md` (code), `docs/working-rules.md` (how we work),
`docs/work-doc-guide.md` (how to write a work doc).

## Commit messages

Format, no exceptions: `type(scope): description`

- `type` is one of `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.
- `scope` is mandatory: the service or area touched: `core`, `ai`, `web`, `infra`, `docs`, `repo`
  (repo-wide scaffolding or config that is not any one service), plus `evals` and `prompts`.
  One commit touches one scope; split multi-service changes into one commit per service.
- Reference the Jira task in the body, not the subject: `Refs: SCRUM-XXX`.
- No AI attribution lines (`Co-Authored-By`, "Generated with Claude Code", etc.) in commits or
  PR descriptions.

## Branches and pull requests

- Branch name: `<name>/<type>-<short-topic>`, for example `nguyentp/feat-scaffold-monorepo`.
  Always start with your own name.
- One PR per task. A PR contains only the files of its own task; do not stack one task's changes
  on another task's branch.
- PR title uses the same `type(scope): description` format, in plain words, without file paths
  with slashes. If it spans scopes, use `repo`.
- Fill every section of `.github/PULL_REQUEST_TEMPLATE.md` with sentences specific to the change.
  The reviewer should understand what changed and why without opening the diff.
- Never merge a PR yourself and never force-push a shared branch.

## Docs

- Everything under `docs/` is lowercase kebab-case, except files a tool requires an exact name
  for (`README.md`, `CLAUDE.md`, `LICENSE`, `CODEOWNERS`, `PULL_REQUEST_TEMPLATE.md`).
- Two kinds of docs, kept apart (details in `docs/work-doc-guide.md`):
  - **Knowledge docs** (`docs/*.md`, `docs/db/`, `docs/lld/`, `docs/ui/`, `docs/research/`,
    `docs/api/`): durable conventions and reference, named after the topic, never after a Jira
    code. Update them when a task changes something durable.
  - **Work docs** (`docs/work/<jira-key>-<short-slug>.md`): the report for one task: what was done,
    the result, decisions and trade-offs specific to the task, checks that were run, the PR, what
    is still open. For a bug: symptom, root cause, fix, regression test. Every task has one.
- Language: docs under `docs/` are written in Vietnamese. Code, comments and every `README.md` are
  in English. Documents submitted to lecturers live on Drive, not in the repo.
- Writing style: state what was chosen, why, and what it costs. Do not narrate who said what in a
  discussion, do not name other projects as comparisons unless they are a required source, and do
  not pad with bold labels or filler openings and closings.
- Diagrams: commit the exported `.png` only, not the `.drawio` source.

## Code

Follow `docs/coding-rules.md`. The formatters, linters and git hooks it lists run through
`lefthook`; do not bypass them with `--no-verify`.
