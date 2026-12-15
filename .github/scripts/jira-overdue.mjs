// Nhắc task Jira quá hạn / hạn hôm nay lên Discord.
// Env: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN, DISCORD_WEBHOOK_JIRA,
//      DISCORD_USER_MAP_JIRA (JSON: Jira accountId -> Discord user ID),
//      PM_DISCORD_ID, JIRA_PROJECT (mặc định SCRUM), PLAN_STATUS (mặc định In Progress),
//      SAMPLE=1 (tùy chọn: gửi thử, không ping ai).
const {
  JIRA_BASE_URL = 'https://bro73.atlassian.net',
  JIRA_EMAIL,
  JIRA_API_TOKEN,
  DISCORD_WEBHOOK_JIRA,
  DISCORD_USER_MAP_JIRA = '{}',
  PM_DISCORD_ID = '',
  JIRA_PROJECT = 'SCRUM',
  PLAN_STATUS = 'In Progress',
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

const base = `project = ${JIRA_PROJECT} AND statusCategory != Done`;
const [overdue, dueToday, inProgress] = await Promise.all([
  searchIssues(`${base} AND duedate < startOfDay() ORDER BY duedate ASC, key ASC`),
  searchIssues(`${base} AND duedate >= startOfDay() AND duedate <= endOfDay() ORDER BY key ASC`),
  searchIssues(`project = ${JIRA_PROJECT} AND status = "${PLAN_STATUS}" ORDER BY duedate ASC, key ASC`),
]);

// Tên hiển thị của thành viên chưa có task nào trong kết quả (để vẫn liệt kê ở kế hoạch).
async function displayName(accountId) {
  const res = await fetch(new URL(`/rest/api/3/user?accountId=${encodeURIComponent(accountId)}`, JIRA_BASE_URL), {
    headers: { Authorization: auth, Accept: 'application/json' },
  });
  return res.ok ? (await res.json()).displayName : accountId;
}

const RED = 0xed4245;
const YELLOW = 0xfee75c;
const BLUE = 0x5865f2;

// Tin dạng Components V2: container có thanh màu, chữ to bằng tin nhắn thường
// (embed bị Discord hiển thị chữ nhỏ). Mention trong Text Display vẫn ping.
const text = (content) => ({ type: 10, content });
const separator = () => ({ type: 14, divider: true, spacing: 1 });
const link = (key) => `[${key}](${JIRA_BASE_URL}/browse/${key})`;
const due = (i) => (i.fields.duedate ? `hạn ${fmtDate(i.fields.duedate).slice(0, 5)}` : 'chưa có hạn');

// Mỗi mục là một Text Display; tách thành nhiều container nếu một container quá dài.
function sections(title, color, items) {
  const out = [];
  let cur = [text(`### ${title}`)], len = title.length;
  for (const it of items) {
    if (len + it.length > 3000 || cur.length >= 30) { out.push(cur); cur = []; len = 0; }
    cur.push(text(it)); len += it.length;
  }
  out.push(cur);
  return out.map((components) => ({ type: 17, accent_color: color, components }));
}

const taskBlock = (i, extra) =>
  `**${link(i.key)}** ${i.fields.summary}\n└ ${mention(i.fields.assignee)} · ${extra} · ${i.fields.status.name}`;

const containers = [];
if (overdue.length)
  containers.push(...sections(`🔴 Quá hạn (${overdue.length})`, RED,
    overdue.map((i) => taskBlock(i, `trễ **${daysBetween(i.fields.duedate, today)} ngày**`))));
if (dueToday.length)
  containers.push(...sections(`🟡 Hết hạn hôm nay (${dueToday.length})`, YELLOW,
    dueToday.map((i) => taskBlock(i, 'hết hạn hôm nay'))));

// Kế hoạch hôm nay: mỗi thành viên (theo bảng map) và các task đang In Progress của họ.
const byPerson = new Map(Object.keys(userMap).map((id) => [id, []]));
const names = new Map();
for (const i of inProgress) {
  const a = i.fields.assignee;
  const key = a?.accountId ?? 'unassigned';
  if (a) names.set(a.accountId, a.displayName);
  if (!byPerson.has(key)) byPerson.set(key, []);
  byPerson.get(key).push(i);
}
const busy = [], idle = [];
for (const [accountId, issues] of byPerson) {
  const who = accountId === 'unassigned' ? '**Chưa giao**'
    : userMap[accountId] ? `<@${userMap[accountId]}>` : `**${names.get(accountId) ?? (await displayName(accountId))}**`;
  if (issues.length)
    busy.push([`👤 ${who}`, ...issues.map((i) => `**${link(i.key)}** ${i.fields.summary}\n└ ${due(i)}`)].join('\n'));
  else idle.push(`👤 ${who}\n└ ⚠️ **Đang không làm gì**`);
}
const planItems = [...busy, ...idle]; // người có task trước, người trống việc cuối
if (planItems.length)
  containers.push(...sections(`📋 Kế hoạch hôm nay (${inProgress.length} task ${PLAN_STATUS})`, BLUE, planItems));

if (containers.length === 0) {
  console.log('Không có gì để nhắc, không gửi.');
  process.exit(0);
}

const people = [...new Set([...overdue, ...dueToday, ...inProgress]
  .map((i) => i.fields.assignee && userMap[i.fields.assignee.accountId])
  .filter((id) => id && id !== PM_DISCORD_ID))];
const header = text([
  `## ⏰ Nhắc hạn task · ${fmtDate(today)}`,
  [PM_DISCORD_ID && `PM <@${PM_DISCORD_ID}>`, ...people.map((id) => `<@${id}>`)].filter(Boolean).join(' · '),
].filter(Boolean).join('\n'));

// Discord: tối đa 40 component và 4000 ký tự chữ mỗi tin → gom container theo giới hạn.
const count = (c) => 1 + c.components.length;
const chars = (c) => c.components.reduce((n, t) => n + t.content.length, 0);
const messages = [];
let batch = [header], n = 1, size = header.content.length;
for (const c of containers) {
  if (batch.length && (n + count(c) > 40 || size + chars(c) > 3800)) { messages.push(batch); batch = []; n = 0; size = 0; }
  batch.push(c); n += count(c); size += chars(c);
}
if (batch.length) messages.push(batch);

for (const components of messages) {
  const res = await fetch(`${DISCORD_WEBHOOK_JIRA}?wait=true&with_components=true`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      flags: 1 << 15, // IS_COMPONENTS_V2
      components,
      allowed_mentions: SAMPLE ? { parse: [] } : { parse: ['users'] },
    }),
  });
  if (!res.ok) throw new Error(`Discord ${res.status}: ${await res.text()}`);
  console.log('Discord message id:', (await res.json()).id);
}
console.log(`Đã gửi: ${overdue.length} quá hạn, ${dueToday.length} hết hạn hôm nay, ${inProgress.length} đang làm (${messages.length} tin).`);
