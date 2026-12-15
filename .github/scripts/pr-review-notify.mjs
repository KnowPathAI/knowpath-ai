// Thông báo Discord cho PR: nhờ review (ping reviewer) và kết quả review (ping chủ PR).
// Env: DISCORD_WEBHOOK_PR, DISCORD_USER_MAP (JSON: GitHub login -> Discord user ID),
//      GITHUB_EVENT_NAME, GITHUB_EVENT_PATH (GitHub Actions tự cấp), JIRA_BASE_URL.
import { readFileSync } from 'node:fs';

const {
  DISCORD_WEBHOOK_PR,
  DISCORD_USER_MAP = '{}',
  GITHUB_EVENT_NAME,
  GITHUB_EVENT_PATH,
  JIRA_BASE_URL = 'https://bro73.atlassian.net',
  JIRA_KEY_PATTERN = 'SCRUM-\\d+',
  SAMPLE, // '1': gắn nhãn [MẪU] và không ping ai (để thử format)
} = process.env;

if (!DISCORD_WEBHOOK_PR) {
  console.log('::warning::DISCORD_WEBHOOK_PR chưa được cấu hình, bỏ qua.');
  process.exit(0);
}

const event = JSON.parse(readFileSync(GITHUB_EVENT_PATH, 'utf8'));
const userMap = JSON.parse(DISCORD_USER_MAP || '{}');
const pr = event.pull_request;

const who = (login) => (userMap[login] ? `<@${userMap[login]}>` : `@${login}`);
const prLink = `[#${pr.number} ${pr.title}](<${pr.html_url}>)`;

function jiraLinks() {
  const text = `${pr.title}\n${pr.head.ref}\n${pr.body ?? ''}`;
  const keys = [...new Set(text.match(new RegExp(`\\b${JIRA_KEY_PATTERN}\\b`, 'g')) ?? [])].slice(0, 3);
  return keys.map((k) => `[${k}](<${JIRA_BASE_URL}/browse/${k}>)`).join(' ');
}

function reviewRequestMessage(logins) {
  if (logins.length === 0) return null;
  const jira = jiraLinks();
  return [
    `📣 **Nhờ review** · ${logins.map(who).join(' ')}`,
    prLink,
    `└ ✍️ Tác giả: ${who(pr.user.login)}${jira ? ` · 🎫 ${jira}` : ''}`,
  ].join('\n');
}

function buildMessage() {
  if (GITHUB_EVENT_NAME === 'pull_request' || GITHUB_EVENT_NAME === 'pull_request_target') {
    if (pr.draft) return null; // draft: chờ Ready for review
    const all = (pr.requested_reviewers ?? []).map((u) => u.login);
    switch (event.action) {
      case 'opened':
      case 'ready_for_review':
        return reviewRequestMessage(all);
      case 'review_requested': {
        // Reviewer gán ngay lúc tạo PR đã nằm trong tin 'opened' → bỏ qua để không trùng.
        const ageSec = (Date.now() - Date.parse(pr.created_at)) / 1000;
        if (ageSec < 90) return null;
        const login = event.requested_reviewer?.login; // gán team thì không có login
        return login ? reviewRequestMessage([login]) : null;
      }
      default:
        return null;
    }
  }

  if (GITHUB_EVENT_NAME === 'pull_request_review' && event.action === 'submitted') {
    const reviewer = event.review.user.login;
    if (reviewer === pr.user.login) return null;
    const state = event.review.state.toLowerCase();
    const reviewLink = `[Xem nhận xét](<${event.review.html_url}>)`;
    if (state === 'approved')
      return [`✅ **Đã approve** · ${who(pr.user.login)}`, prLink, `└ 👤 Reviewer: ${who(reviewer)}${event.review.body ? ` · 💬 ${reviewLink}` : ''}`].join('\n');
    if (state === 'changes_requested')
      return [`🔁 **Yêu cầu sửa** · ${who(pr.user.login)}`, prLink, `└ 👤 Reviewer: ${who(reviewer)} · 💬 ${reviewLink}`].join('\n');
  }
  return null;
}

const built = buildMessage();
const content = built && SAMPLE ? `**[MẪU]** ${built}` : built;
if (!content) {
  console.log(`Không cần gửi (${GITHUB_EVENT_NAME}/${event.action}).`);
  process.exit(0);
}

const res = await fetch(DISCORD_WEBHOOK_PR, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ content: content.slice(0, 2000), allowed_mentions: { parse: SAMPLE ? [] : ['users'] }, flags: 4 }),
});
if (!res.ok) throw new Error(`Discord ${res.status}: ${await res.text()}`);
console.log('Đã gửi:', content);
