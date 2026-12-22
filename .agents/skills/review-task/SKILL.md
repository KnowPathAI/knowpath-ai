---
name: review-task
description: Use when the person is the Reviewer of a PR and asks to review it ("review PR", "xem giúp PR", "duyệt task"). Asks how they want to review, runs the standard checks (CI, format, spec, PR template, secrets), drafts the comments, and posts Approve or Request changes on GitHub only when the person says so.
---

# Review a task PR

Help the Reviewer review one PR. The Reviewer decides; you check, draft and, only when told, post. Talk to the person in
Vietnamese, in plain words. Do not change Jira yourself. Done follows [working-rules.md](../../../docs/rules/working-rules.md) section 5.6: the author moves it after the last PR is merged, the Reviewer moves it for a task with no PR. Remind the person when it is their turn.

## 1. Ask how to review

Get the PR number (or the branch). If the person already named the review level or focus, use it; otherwise ask which kind of review:

1. 🚀 Nhanh: CI, the spec's completion criteria, the PR template. No line-by-line reading.
2. 🔍 Kỹ: everything in 1, plus read every changed file against the spec and the rules.
3. 🎯 Theo trọng tâm: the person names what to look at (for example "chỉ xem quyền hạn", "chỉ xem test").

Whatever the kind, always run the standard checks in section 2. Ask if they also want you to run the checks locally (slow, needs
the tools installed); by default read the CI result instead of rerunning it.

## 2. Standard checks (always)

Use `gh pr view <n> --json title,body,baseRefName,headRefName,mergeStateStatus,reviewRequests,files` and `gh pr checks <n>`.

| Check | How |
|---|---|
| CI | `gh pr checks`: every required check passed. A failing or pending check is reported, not guessed. Format and lint come from this result (`spotless`, `ruff`, `prettier`/`eslint` run in CI), not from rerunning them |
| Up to date | `mergeStateStatus` is not `BEHIND`; the PR targets `dev` |
| Title and commits | Title and every commit follow `type(scope): description`, one scope per commit, `Refs: SCRUM-XXX` in the body, no AI attribution lines |
| PR template | Every section is filled with real sentences; Verification lists what matches, what differs, what was not run; the "I read all AI-generated changes" box is the author's to tick, do not tick it |
| Spec and docs | A spec exists in `docs/specs/<module or common>/`; the work doc `docs/work/<jira-key>-<slug>.md` is short and links the spec; lasting decisions are in the module `README.md` |
| Scope | The PR only contains files of this task; no new library, file or behavior outside the spec |
| Secrets | Scan the diff for keys, tokens, passwords, `.env` content; report any hit at once and do not paste the value |
| Hard rules | No edit to a merged Flyway migration; `services/ai` does not connect to PostgreSQL or call `core`; nothing security related committed |

Run local checks only when the person asked: the commands are in `AGENTS.md` ("Repo map and checks"). Do not run anything that
starts services or installs tools without asking.

## 3. Review the content

For 🔍 and 🎯, read the diff (`gh pr diff <n>`) against the spec and `docs/rules/coding-rules.md`. Look for: a completion criterion with no
test, a test that does not check real behavior (compare the tests with the spec criteria: success path, invalid input, access and data scope, effect on existing behavior; for example an edit endpoint needs a test that the owner can edit and one that another person cannot, not only a 200), a criterion that was removed or weakened in the diff to match the code, behavior the spec does not mention, permission checks missing, error handling that
swallows failures, and anything the author did not list as not verified.

## 4. Draft, then wait

Show the person a short report in three groups: Đạt, Cần sửa, Chưa kiểm được (with the reason). Each "Cần sửa" item says which file and
line, what is wrong and what to change, so the author can act without asking. Propose a verdict:

- ✅ **Approve** when every required check passed and nothing under "Cần sửa" remains.
- 🔁 **Request changes** when something must be fixed first. List exactly what.

Do not post anything yet.

## 5. Post only on the person's word

When the person says to post:

- Approve: `gh pr review <n> --approve --body "<short note>"`.
- Request changes: `gh pr review <n> --request-changes --body "<the list from 'Cần sửa'>"`, or line comments for specific lines.

Write the text in the person's voice, in Vietnamese unless the PR is in English. No AI attribution line ("Generated with", "Co-Authored-By"
or similar). Never merge the PR, never push to the author's branch, never resolve their comments, and never change Jira on your own. After
Approve, the author merges ([working-rules.md](../../../docs/rules/working-rules.md) section 5.5); after Request changes, the author moves the
task back to In Progress.
