# Discord notifications

| Event | Channel | Who gets pinged | Runs on |
|---|---|---|---|
| PR opened as ready / draft → Ready for review | Captain Hook | all requested reviewers (one message) | `.github/workflows/discord-pr-review.yml` |
| Reviewer added later | Captain Hook | that reviewer | same |
| Review Approved / Changes requested | Captain Hook | PR author | same |
| Jira task → **In Review** (needs **Evidence**) | Bot Jira | the task's **Reviewer** (PM if empty) | Jira Automation rule |
| Overdue / due today (08:30 daily) | Bot Jira | each assignee + PM | `.github/workflows/jira-overdue.yml` (only runs from `main`) |

Not notified: new PR, draft PR, comment-only reviews, merges.

## Configuration (repo Settings → Secrets and variables → Actions)

- Secrets: `DISCORD_WEBHOOK_PR`, `DISCORD_WEBHOOK_JIRA`, `JIRA_EMAIL`, `JIRA_API_TOKEN`
- Variables:
  - `DISCORD_USER_MAP` — `{"<github login>": "<discord user id>"}`
  - `DISCORD_USER_MAP_JIRA` — `{"<jira accountId>": "<discord user id>"}`
  - `PM_DISCORD_ID` — Discord user ID of the PM

New member: add them to both maps. Discord ID: type `\@name` in any channel, copy the number.

Test the overdue reminder without pinging anyone: Actions → *Jira overdue reminder* → Run workflow → tick *sample*.
