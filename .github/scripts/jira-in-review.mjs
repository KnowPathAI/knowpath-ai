// Báo khi task Jira đổi trạng thái liên quan đến review:
//   → In Review           : Discord kênh Jira riêng của từng Reviewer (thiếu Reviewer thì kênh chung, ping PM); Slack #jira.
//   In Review → In Progress: Discord kênh Jira riêng của người làm ("yêu cầu sửa").
//   → Done                 : Slack #jira; Discord kênh Jira riêng của người làm khi Done đi từ In Review ("được duyệt").
// Hỏi Jira một lần mỗi lượt chạy (DURATION_SECONDS=0); cron-job.org gọi workflow mỗi 1 phút nên độ trễ ~1 phút.
// Chống gửi trùng: issue property `notify-state` ghi id của lần đổi trạng thái đã báo, riêng cho từng loại tin và từng nơi gửi.
// Env: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN, DISCORD_WEBHOOKS (JSON {"jira": {accountId: url}}),
//      DISCORD_WEBHOOK_JIRA (kênh chung, dùng khi người đó chưa có kênh riêng), SLACK_WEBHOOK_JIRA,
//      DISCORD_USER_MAP_JIRA, PM_DISCORD_ID, JIRA_PROJECT, REVIEW_STATUS (mặc định "In Review"),
//      DURATION_SECONDS (mặc định 0 = chạy 1 lần), POLL_SECONDS (mặc định 60),
//      LOOKBACK_MINUTES (mặc định 60), SAMPLE=1 (gửi thử, không ping, không ghi dấu).
import { classifyStatusChange, parseJson, postDiscord, postSlack, routeToPeople, slackEscape } from './notify-route.mjs';

const {
  JIRA_BASE_URL = 'https://bro73.atlassian.net',
  JIRA_EMAIL,
  JIRA_API_TOKEN,
  DISCORD_WEBHOOKS,
  DISCORD_WEBHOOK_JIRA,
  SLACK_WEBHOOK_JIRA,
  DISCORD_USER_MAP_JIRA = '{}',
  PM_DISCORD_ID = '',
  JIRA_PROJECT = 'SCRUM',
  REVIEW_STATUS = 'In Review',
  DURATION_SECONDS = '0',
  POLL_SECONDS = '60',
  LOOKBACK_MINUTES = '60',
  SAMPLE,
} = process.env;

for (const [k, v] of Object.entries({ JIRA_EMAIL, JIRA_API_TOKEN })) {
  if (!v) { console.error(`Thiếu biến môi trường ${k}`); process.exit(1); }
}

const PROP = 'notify-state';
const LEGACY_PROP = 'discord-in-review'; // bản cũ: { transitionId } của lần sang In Review đã báo Discord
const userMap = parseJson(DISCORD_USER_MAP_JIRA);
const webhooks = parseJson(DISCORD_WEBHOOKS);
const auth = 'Basic ' + Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function jira(path, init = {}) {
  const res = await fetch(new URL(path, JIRA_BASE_URL), {
    ...init,
    headers: { Authorization: auth, Accept: 'application/json', 'Content-Type': 'application/json', ...init.headers },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Jira ${res.status} ${path}: ${await res.text()}`);
  const text = await res.text();
  return text ? JSON.parse(text) : {};
}

// Lần đổi trạng thái gần nhất của task: { id, from, to, created } (changelog có thể nhiều trang, id tăng dần).
async function lastStatusChange(key) {
  let startAt = 0, found = null;
  for (;;) {
    const page = await jira(`/rest/api/3/issue/${key}/changelog?startAt=${startAt}&maxResults=100`);
    for (const h of page.values) {
      const it = h.items.find((i) => i.field === 'status');
      if (it) found = { id: h.id, from: it.fromString, to: it.toString, created: h.created };
    }
    if (page.isLast || page.values.length === 0) return found;
    startAt += page.values.length;
  }
}

const mention = (user) => (user && userMap[user.accountId] ? `<@${userMap[user.accountId]}>` : user?.displayName ?? 'Chưa giao');
const nameOf = (user) => user?.displayName ?? 'Chưa giao';
const taskLink = (issue) => `**[${issue.key}](<${JIRA_BASE_URL}/browse/${issue.key}>)** ${issue.fields.summary}`;

// Mỗi tin Discord: { url, content } (ping theo mention trong content). Người chưa có kênh riêng rơi về kênh chung.
function discordMessages(event, issue, assignee, reviewers) {
  const shared = DISCORD_WEBHOOK_JIRA;
  const link = taskLink(issue);
  const reviewerNames = reviewers.map(nameOf).join(', ') || 'chưa có';
  if (event.kind === 'inReview') {
    if (reviewers.length === 0)
      return shared
        ? [{ url: shared, content: [`🔍 **Nhờ review task** · PM${PM_DISCORD_ID ? ` <@${PM_DISCORD_ID}>` : ''}`, link, `└ 👤 Người làm: ${mention(assignee)}`, '└ ⚠️ Task chưa có reviewer'].join('\n') }]
        : [];
    return routeToPeople({ webhooks, kind: 'jira', keys: reviewers.map((r) => r.accountId), fallbackUrl: shared }).map(({ url, keys }) => ({
      url,
      content: [`🔍 **Nhờ review task** · ${keys.map((id) => mention(reviewers.find((r) => r.accountId === id))).join(' ')}`, link, `└ 👤 Người làm: ${mention(assignee)}`].join('\n'),
    }));
  }
  if (event.kind === 'changes' || (event.kind === 'done' && event.fromReview)) {
    if (!assignee) return [];
    const head = event.kind === 'changes' ? '🔁 **Yêu cầu sửa task**' : '✅ **Task đã được duyệt, Done**';
    return routeToPeople({ webhooks, kind: 'jira', keys: [assignee.accountId], fallbackUrl: shared }).map(({ url }) => ({
      url,
      content: [`${head} · ${mention(assignee)}`, link, `└ 🔍 Reviewer: ${reviewerNames}`].join('\n'),
    }));
  }
  return [];
}

function slackText(event, issue, assignee, reviewers) {
  if (event.kind !== 'inReview' && event.kind !== 'done') return null;
  const head = event.kind === 'inReview' ? '🔍 *Task cần review*' : '✅ *Task xong*';
  const reviewerLine = reviewers.length ? ` · 🔍 Reviewer: ${slackEscape(reviewers.map(nameOf).join(', '))}` : event.kind === 'inReview' ? ' · ⚠️ chưa có reviewer' : '';
  return [
    `${head} <${JIRA_BASE_URL}/browse/${issue.key}|${issue.key}> ${slackEscape(issue.fields.summary)}`,
    `└ 👤 ${slackEscape(nameOf(assignee))}${reviewerLine}`,
  ].join('\n');
}

async function checkOnce() {
  const jql = `project = ${JIRA_PROJECT} AND status changed after -${LOOKBACK_MINUTES}m`;
  const url = `/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&fields=*all&expand=names&maxResults=50`;
  const { issues = [], names = {} } = await jira(url);
  const reviewerField = Object.keys(names).find((id) => names[id] === 'Reviewer');
  const cutoff = Date.now() - Number(LOOKBACK_MINUTES) * 60_000;

  for (const issue of issues) {
    const change = await lastStatusChange(issue.key);
    // Chỉ báo lần đổi trạng thái mới nhất, còn trong khoảng nhìn lại, và task vẫn đang ở trạng thái đó.
    if (!change || Date.parse(change.created) < cutoff || issue.fields.status?.name !== change.to) continue;
    const event = classifyStatusChange(change.from, change.to, REVIEW_STATUS);
    if (!event) continue;

    const state = (await jira(`/rest/api/3/issue/${issue.key}/properties/${PROP}`))?.value ?? {};
    const legacy = await jira(`/rest/api/3/issue/${issue.key}/properties/${LEGACY_PROP}`);
    if (event.kind === 'inReview' && legacy?.value?.transitionId === change.id && !state['inReview:discord']) state['inReview:discord'] = change.id;

    const f = issue.fields;
    // Reviewer là field nhiều người (mảng, ít nhất 1 người); rỗng hoặc không có = chưa có reviewer.
    const raw = reviewerField ? f[reviewerField] : null;
    const reviewers = (Array.isArray(raw) ? raw : raw ? [raw] : []).filter(Boolean);

    const mark = async (key) => {
      state[key] = change.id;
      if (!SAMPLE)
        await jira(`/rest/api/3/issue/${issue.key}/properties/${PROP}`, { method: 'PUT', body: JSON.stringify(state) });
    };

    if (state[`${event.kind}:discord`] !== change.id) {
      const messages = discordMessages(event, issue, f.assignee, reviewers);
      for (const m of messages) await postDiscord(m.url, m.content, { ping: !SAMPLE });
      if (messages.length) console.log(`Đã báo Discord ${issue.key} (${event.kind}, ${messages.length} tin)`);
      await mark(`${event.kind}:discord`);
    }

    const text = SLACK_WEBHOOK_JIRA ? slackText(event, issue, f.assignee, reviewers) : null;
    if (text && state[`${event.kind}:slack`] !== change.id) {
      try {
        await postSlack(SLACK_WEBHOOK_JIRA, text);
        console.log(`Đã báo Slack ${issue.key} (${event.kind})`);
        await mark(`${event.kind}:slack`);
      } catch (e) {
        console.error(`Slack lỗi ${issue.key}: ${e.message}`); // thử lại ở vòng sau, không chặn Discord
      }
    }
  }
}

const deadline = Date.now() + Number(DURATION_SECONDS) * 1000;
do {
  try {
    await checkOnce();
  } catch (e) {
    console.error(e.message); // lỗi tạm thời: thử lại ở vòng sau
  }
  if (Date.now() + Number(POLL_SECONDS) * 1000 > deadline) break;
  await sleep(Number(POLL_SECONDS) * 1000);
} while (true);
