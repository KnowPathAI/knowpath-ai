// Thông báo cho PR:
//   Discord, kênh riêng của từng người: được gán làm reviewer (kênh người đó), review xong Approved / Changes requested (kênh chủ PR).
//   Slack #github: PR mới.
// Env: DISCORD_WEBHOOKS (JSON {"github": {login: url}}), DISCORD_WEBHOOK_PR (kênh chung, dùng khi người đó chưa có kênh riêng),
//      SLACK_WEBHOOK_GITHUB, DISCORD_USER_MAP (JSON: GitHub login -> Discord user ID),
//      PERSON_NAME_MAP (JSON: GitHub login -> tên hiển thị, dùng trong tin Slack; thiếu thì hiện login),
//      GITHUB_EVENT_NAME, GITHUB_EVENT_PATH (GitHub Actions tự cấp), JIRA_BASE_URL.
import { readFileSync } from 'node:fs';
import { parseJson, postDiscord, postSlack, routeToPeople, slackEscape } from './notify-route.mjs';

const {
  DISCORD_WEBHOOKS,
  DISCORD_WEBHOOK_PR,
  SLACK_WEBHOOK_GITHUB,
  DISCORD_USER_MAP = '{}',
  PERSON_NAME_MAP = '{}',
  GITHUB_EVENT_NAME,
  GITHUB_EVENT_PATH,
  JIRA_BASE_URL = 'https://bro73.atlassian.net',
  JIRA_KEY_PATTERN = 'SCRUM-\\d+',
  SAMPLE, // '1': gửi thử, không ping ai
} = process.env;

const event = JSON.parse(readFileSync(GITHUB_EVENT_PATH, 'utf8'));
const userMap = parseJson(DISCORD_USER_MAP);
const webhooks = parseJson(DISCORD_WEBHOOKS);
const nameMap = parseJson(PERSON_NAME_MAP);
const nameOf = (login) => nameMap[login] ?? login;
const pr = event.pull_request;

const who = (login) => (userMap[login] ? `<@${userMap[login]}>` : nameOf(login));
const prLink = `[#${pr.number} ${pr.title}](<${pr.html_url}>)`;

// Chỉ lấy mã ở dòng khai báo "Refs:" / "Task:" trong description, không quét cả description
// (task phụ thuộc được nhắc tới sẽ bị tính nhầm). Không có dòng đó thì xem title, rồi tên nhánh.
function jiraKeys() {
  const find = (text) => [...new Set((String(text).match(new RegExp(`\\b${JIRA_KEY_PATTERN}\\b`, 'gi')) ?? []).map((k) => k.toUpperCase()))];
  const body = (pr.body ?? '').replace(/<!--[\s\S]*?-->/g, '');
  const declared = body.match(/^[ \t]*(?:[-*][ \t]+)?(?:\*\*)?(?:Refs|Task)(?:\*\*)?[ \t]*:.*$/gim) ?? [];
  const keys = [declared.join('\n'), pr.title, pr.head.ref].map(find).find((list) => list.length) ?? [];
  return keys.slice(0, 3);
}

function reviewRequestMessage(logins) {
  const keys = jiraKeys();
  const jira = keys.map((k) => `[${k}](<${JIRA_BASE_URL}/browse/${k}>)`).join(' ');
  return [
    `📣 **Nhờ review** · ${logins.map(who).join(' ')}`,
    prLink,
    `└ ✍️ Tác giả: ${who(pr.user.login)}${jira ? ` · 🎫 ${jira}` : ''}`,
  ].join('\n');
}

function newPrSlackText() {
  const keys = jiraKeys().map((k) => `<${JIRA_BASE_URL}/browse/${k}|${k}>`);
  const reviewers = (pr.requested_reviewers ?? []).map((u) => nameOf(u.login));
  return [
    `🆕 *PR mới* <${pr.html_url}|#${pr.number} ${slackEscape(pr.title)}>`,
    `└ ✍️ ${nameOf(pr.user.login)}${keys.length ? ` · 🎫 ${keys.join(' ')}` : ''}${reviewers.length ? ` · 🔍 ${reviewers.join(', ')}` : ' · chưa gán reviewer'}`,
  ].join('\n');
}

// Trả về { discord: [{ login, content }], slack: text | null }. Mỗi `login` là người nhận, quyết định kênh Discord.
function plan() {
  const none = { discord: [], slack: null };

  if (GITHUB_EVENT_NAME === 'pull_request' || GITHUB_EVENT_NAME === 'pull_request_target') {
    if (pr.draft) return none; // draft: chờ Ready for review
    switch (event.action) {
      case 'opened': // chỉ báo Slack; reviewer gán lúc tạo PR sẽ tới ở sự kiện review_requested ngay sau
        return { discord: [], slack: newPrSlackText() };
      case 'ready_for_review': {
        // PR mở ở dạng draft rồi mới sẵn sàng: báo Slack, và báo từng reviewer đang được gán vào kênh riêng của họ
        const logins = (pr.requested_reviewers ?? []).map((u) => u.login);
        return { discord: logins.map((login) => ({ login, content: reviewRequestMessage([login]) })), slack: newPrSlackText() };
      }
      case 'review_requested': {
        const rr = event.requested_reviewer;
        if (!rr || rr.type === 'Bot') return none; // gán team hoặc Copilot thì không có ai để báo
        return { discord: [{ login: rr.login, content: reviewRequestMessage([rr.login]) }], slack: null };
      }
      default:
        return none;
    }
  }

  if (GITHUB_EVENT_NAME === 'pull_request_review' && event.action === 'submitted') {
    const reviewer = event.review.user.login;
    if (reviewer === pr.user.login) return none;
    const state = event.review.state.toLowerCase();
    const reviewLink = `[Xem nhận xét](<${event.review.html_url}>)`;
    const author = pr.user.login;
    if (state === 'approved')
      return {
        discord: [{ login: author, content: [`✅ **Đã approve** · ${who(author)}`, prLink, `└ 👤 Reviewer: ${who(reviewer)}${event.review.body ? ` · 💬 ${reviewLink}` : ''}`].join('\n') }],
        slack: null,
      };
    if (state === 'changes_requested')
      return {
        discord: [{ login: author, content: [`🔁 **Yêu cầu sửa** · ${who(author)}`, prLink, `└ 👤 Reviewer: ${who(reviewer)} · 💬 ${reviewLink}`].join('\n') }],
        slack: null,
      };
  }
  return none;
}

const { discord, slack } = plan();
if (discord.length === 0 && !slack) {
  console.log(`Không cần gửi (${GITHUB_EVENT_NAME}/${event.action}).`);
  process.exit(0);
}

const failures = [];
const attempt = async (label, send) => {
  try {
    await send();
  } catch (e) {
    failures.push(`${label}: ${e.message}`);
  }
};

for (const item of discord) {
  // Mỗi người một kênh riêng; người chưa có kênh thì rơi về kênh chung.
  const [target] = routeToPeople({ webhooks, kind: 'github', keys: [item.login], fallbackUrl: DISCORD_WEBHOOK_PR });
  if (!target) {
    console.log(`::warning::${item.login} chưa có kênh Discord riêng và không có kênh chung, bỏ qua.`);
    continue;
  }
  await attempt(`Discord ${item.login}`, async () => {
    await postDiscord(target.url, item.content, { ping: !SAMPLE });
    console.log(`Đã gửi cho ${item.login}:`, item.content);
  });
}

if (slack && SLACK_WEBHOOK_GITHUB) {
  await attempt('Slack', async () => {
    await postSlack(SLACK_WEBHOOK_GITHUB, slack);
    console.log('Đã gửi Slack:', slack);
  });
}

if (failures.length) throw new Error(failures.join('; '));
