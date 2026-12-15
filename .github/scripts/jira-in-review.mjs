// Báo Discord khi task Jira chuyển sang In Review (ping Reviewer, thiếu thì ping PM).
// Hỏi Jira một lần mỗi lượt chạy (DURATION_SECONDS=0); cron-job.org gọi workflow mỗi 1 phút nên độ trễ ~1 phút.
// Chống gửi trùng: ghi issue property `discord-in-review` = id của lần chuyển trạng thái đã báo.
// Env: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN, DISCORD_WEBHOOK_JIRA, DISCORD_USER_MAP_JIRA,
//      PM_DISCORD_ID, JIRA_PROJECT, REVIEW_STATUS (mặc định "In Review"),
//      DURATION_SECONDS (mặc định 0 = chạy 1 lần), POLL_SECONDS (mặc định 60),
//      LOOKBACK_MINUTES (mặc định 60), SAMPLE=1 (gửi thử, không ping, không ghi dấu).
const {
  JIRA_BASE_URL = 'https://bro73.atlassian.net',
  JIRA_EMAIL,
  JIRA_API_TOKEN,
  DISCORD_WEBHOOK_JIRA,
  DISCORD_USER_MAP_JIRA = '{}',
  PM_DISCORD_ID = '',
  JIRA_PROJECT = 'SCRUM',
  REVIEW_STATUS = 'In Review',
  DURATION_SECONDS = '0',
  POLL_SECONDS = '60',
  LOOKBACK_MINUTES = '60',
  SAMPLE,
} = process.env;

for (const [k, v] of Object.entries({ JIRA_EMAIL, JIRA_API_TOKEN, DISCORD_WEBHOOK_JIRA })) {
  if (!v) { console.error(`Thiếu biến môi trường ${k}`); process.exit(1); }
}

const PROP = 'discord-in-review';
const userMap = JSON.parse(DISCORD_USER_MAP_JIRA || '{}');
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

// Id của lần chuyển sang REVIEW_STATUS gần nhất (changelog có thể nhiều trang).
async function lastReviewTransitionId(key) {
  let startAt = 0, found = null;
  for (;;) {
    const page = await jira(`/rest/api/3/issue/${key}/changelog?startAt=${startAt}&maxResults=100`);
    for (const h of page.values)
      if (h.items.some((it) => it.field === 'status' && it.toString === REVIEW_STATUS)) found = h.id;
    if (page.isLast || page.values.length === 0) return found;
    startAt += page.values.length;
  }
}

const mention = (user) => (user && userMap[user.accountId] ? `<@${userMap[user.accountId]}>` : user?.displayName ?? 'Chưa giao');

async function checkOnce() {
  const jql = `project = ${JIRA_PROJECT} AND status = "${REVIEW_STATUS}" AND status changed to "${REVIEW_STATUS}" after -${LOOKBACK_MINUTES}m`;
  const url = `/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&fields=*all&expand=names&maxResults=50`;
  const { issues = [], names = {} } = await jira(url);
  const reviewerField = Object.keys(names).find((id) => names[id] === 'Reviewer');

  for (const issue of issues) {
    const transitionId = await lastReviewTransitionId(issue.key);
    const sent = await jira(`/rest/api/3/issue/${issue.key}/properties/${PROP}`);
    if (transitionId && sent?.value?.transitionId === transitionId) continue;

    const f = issue.fields;
    // Reviewer là field nhiều người (mảng, ít nhất 1 người) → ping tất cả; rỗng hoặc không có = chưa có reviewer.
    const rawReviewer = reviewerField ? f[reviewerField] : null;
    const reviewers = (Array.isArray(rawReviewer) ? rawReviewer : rawReviewer ? [rawReviewer] : []).filter(Boolean);
    const reviewer = reviewers.length > 0;
    const lines = [
      reviewer
        ? `🔍 **Nhờ review task** · ${reviewers.map(mention).join(" ")}`
        : `🔍 **Nhờ review task** · PM${PM_DISCORD_ID ? ` <@${PM_DISCORD_ID}>` : ''}`,
      `**[${issue.key}](<${JIRA_BASE_URL}/browse/${issue.key}>)** ${f.summary}`,
      `└ 👤 Người làm: ${mention(f.assignee)}`,
    ];
    if (!reviewer) lines.push('└ ⚠️ Task chưa có reviewer');

    const res = await fetch(`${DISCORD_WEBHOOK_JIRA}?wait=true`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: lines.join('\n'), allowed_mentions: { parse: SAMPLE ? [] : ['users'] }, flags: 4 }),
    });
    if (!res.ok) throw new Error(`Discord ${res.status}: ${await res.text()}`);
    console.log(`Đã báo ${issue.key} (message ${(await res.json()).id})`);

    if (!SAMPLE)
      await jira(`/rest/api/3/issue/${issue.key}/properties/${PROP}`, {
        method: 'PUT',
        body: JSON.stringify({ transitionId, notifiedAt: new Date().toISOString() }),
      });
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
