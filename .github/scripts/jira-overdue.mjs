// Nhắc task Jira quá hạn / hạn hôm nay lên Discord.
// Env: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN, DISCORD_WEBHOOK_JIRA,
//      DISCORD_USER_MAP_JIRA (JSON: Jira accountId -> Discord user ID),
//      PM_DISCORD_ID, JIRA_PROJECT (mặc định SCRUM),
//      SAMPLE=1 (tùy chọn: gửi thử, không ping ai).
const {
  JIRA_BASE_URL = 'https://bro73.atlassian.net',
  JIRA_EMAIL,
  JIRA_API_TOKEN,
  DISCORD_WEBHOOK_JIRA,
  DISCORD_USER_MAP_JIRA = '{}',
  PM_DISCORD_ID = '',
  JIRA_PROJECT = 'SCRUM',
  SAMPLE,
} = process.env;

for (const [k, v] of Object.entries({ JIRA_EMAIL, JIRA_API_TOKEN, DISCORD_WEBHOOK_JIRA })) {
  if (!v) { console.error(`Thiếu biến môi trường ${k}`); process.exit(1); }
}

const TZ = 'Asia/Ho_Chi_Minh';
const userMap = JSON.parse(DISCORD_USER_MAP_JIRA);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date()); // YYYY-MM-DD
const auth = 'Basic ' + Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64');

async function searchIssues(jql) {
  const issues = [];
  let nextPageToken;
  do {
    const url = new URL('/rest/api/3/search/jql', JIRA_BASE_URL);
    url.searchParams.set('jql', jql);
    url.searchParams.set('fields', 'summary,status,assignee,duedate');
    url.searchParams.set('maxResults', '100');
    if (nextPageToken) url.searchParams.set('nextPageToken', nextPageToken);
    const res = await fetch(url, { headers: { Authorization: auth, Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Jira ${res.status}: ${await res.text()}`);
    const data = await res.json();
    issues.push(...data.issues);
    nextPageToken = data.isLast ? undefined : data.nextPageToken;
  } while (nextPageToken);
  return issues;
}

const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
const fmtDate = (d) => d.split('-').reverse().join('/');
const mention = (assignee) => {
  if (!assignee) return 'Chưa giao';
  const id = userMap[assignee.accountId];
  return id ? `<@${id}>` : assignee.displayName;
};
const block = (i, extra) =>
  `**[${i.key}](${JIRA_BASE_URL}/browse/${i.key})** ${i.fields.summary}\n└ ${mention(i.fields.assignee)} · ${extra} · ${i.fields.status.name}`;

const base = `project = ${JIRA_PROJECT} AND statusCategory != Done`;
const [overdue, dueToday] = await Promise.all([
  searchIssues(`${base} AND duedate < startOfDay() ORDER BY duedate ASC, key ASC`),
  searchIssues(`${base} AND duedate >= startOfDay() AND duedate <= endOfDay() ORDER BY key ASC`),
]);

if (overdue.length === 0 && dueToday.length === 0) {
  console.log('Không có task quá hạn hay hạn hôm nay, không gửi.');
  process.exit(0);
}

const RED = 0xed4245;
const YELLOW = 0xfee75c;

// Embed có thanh màu: đỏ = quá hạn, vàng = hết hạn hôm nay.
// Mention trong embed không ping, nên dòng ping (PM + người làm) nằm ở content.
function sectionEmbeds(title, color, items) {
  const embeds = [];
  let desc = '';
  for (const b of items) {
    if (desc && (desc + '\n\n' + b).length > 3800) { embeds.push(desc); desc = b; }
    else desc = desc ? `${desc}\n\n${b}` : b;
  }
  if (desc) embeds.push(desc);
  return embeds.map((d, n) => ({ ...(n === 0 ? { title } : {}), description: d, color }));
}

const embeds = [];
if (overdue.length)
  embeds.push(...sectionEmbeds(`🔴 Quá hạn (${overdue.length})`, RED,
    overdue.map((i) => block(i, `trễ **${daysBetween(i.fields.duedate, today)} ngày**`))));
if (dueToday.length)
  embeds.push(...sectionEmbeds(`🟡 Hết hạn hôm nay (${dueToday.length})`, YELLOW,
    dueToday.map((i) => block(i, 'hết hạn hôm nay'))));

const people = [...new Set([...overdue, ...dueToday]
  .map((i) => i.fields.assignee && userMap[i.fields.assignee.accountId])
  .filter((id) => id && id !== PM_DISCORD_ID))];
const content = [
  `⏰ **Nhắc hạn task · ${fmtDate(today)}**`,
  [PM_DISCORD_ID && `PM <@${PM_DISCORD_ID}>`, ...people.map((id) => `<@${id}>`)].filter(Boolean).join(' · '),
].filter(Boolean).join('\n');

// Discord: tối đa 10 embed và 6000 ký tự mỗi tin.
const messages = [];
let batch = [], size = 0;
for (const e of embeds) {
  const len = (e.title?.length ?? 0) + e.description.length;
  if (batch.length && (batch.length === 10 || size + len > 5500)) { messages.push(batch); batch = []; size = 0; }
  batch.push(e); size += len;
}
if (batch.length) messages.push(batch);

for (const [n, batchEmbeds] of messages.entries()) {
  const res = await fetch(`${DISCORD_WEBHOOK_JIRA}?wait=true`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...(n === 0 ? { content } : {}),
      embeds: batchEmbeds,
      allowed_mentions: SAMPLE ? { parse: [] } : { parse: ['users'] },
    }),
  });
  if (!res.ok) throw new Error(`Discord ${res.status}: ${await res.text()}`);
  console.log('Discord message id:', (await res.json()).id);
}
console.log(`Đã gửi: ${overdue.length} quá hạn, ${dueToday.length} hết hạn hôm nay (${messages.length} tin).`);
