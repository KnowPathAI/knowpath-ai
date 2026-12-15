// Tổng kết cuối ngày lên Discord: hôm nay mỗi người có task nào chuyển sang Done / In Review.
// Không ping ai (tin buổi tối), chỉ hiện tên.
// Env: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN, DISCORD_WEBHOOK_JIRA,
//      DISCORD_USER_MAP_JIRA (Jira accountId -> Discord ID, cũng là danh sách thành viên),
//      JIRA_PROJECT (mặc định SCRUM), DONE_STATUS (mặc định Done), REVIEW_STATUS (mặc định In Review).
const {
  JIRA_BASE_URL = 'https://bro73.atlassian.net',
  JIRA_EMAIL,
  JIRA_API_TOKEN,
  DISCORD_WEBHOOK_JIRA,
  DISCORD_USER_MAP_JIRA = '{}',
  JIRA_PROJECT = 'SCRUM',
  DONE_STATUS = 'Done',
  REVIEW_STATUS = 'In Review',
} = process.env;

for (const [k, v] of Object.entries({ JIRA_EMAIL, JIRA_API_TOKEN, DISCORD_WEBHOOK_JIRA })) {
  if (!v) { console.error(`Thiếu biến môi trường ${k}`); process.exit(1); }
}

const TZ = 'Asia/Ho_Chi_Minh';
const userMap = JSON.parse(DISCORD_USER_MAP_JIRA || '{}');
const today = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
const fmtDate = (d) => d.split('-').reverse().join('/');
const auth = 'Basic ' + Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64');

async function jira(path) {
  const res = await fetch(new URL(path, JIRA_BASE_URL), { headers: { Authorization: auth, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Jira ${res.status} ${path}: ${await res.text()}`);
  return res.json();
}

async function searchIssues(jql) {
  const issues = [];
  let token;
  do {
    const q = new URLSearchParams({ jql, fields: 'summary,status,assignee', maxResults: '100' });
    if (token) q.set('nextPageToken', token);
    const data = await jira(`/rest/api/3/search/jql?${q}`);
    issues.push(...data.issues);
    token = data.isLast ? undefined : data.nextPageToken;
  } while (token);
  return issues;
}

// "Hôm nay" theo giờ VN (JQL dùng múi giờ của tài khoản gọi API, nên ghi ngày tường minh).
const during = `during ("${today} 00:00", "${today} 23:59")`;
const [done, review] = await Promise.all([
  searchIssues(`project = ${JIRA_PROJECT} AND status = "${DONE_STATUS}" AND status changed to "${DONE_STATUS}" ${during} ORDER BY key ASC`),
  searchIssues(`project = ${JIRA_PROJECT} AND status changed to "${REVIEW_STATUS}" ${during} ORDER BY key ASC`),
]);

async function displayName(accountId) {
  try { return (await jira(`/rest/api/3/user?accountId=${encodeURIComponent(accountId)}`)).displayName; }
  catch { return accountId; }
}

// Gom theo người làm. Task đã Done hôm nay thì không lặp lại ở phần In Review.
const doneKeys = new Set(done.map((i) => i.key));
const byPerson = new Map(Object.keys(userMap).map((id) => [id, []]));
const names = new Map();
const add = (i, label) => {
  const a = i.fields.assignee;
  const key = a?.accountId ?? 'unassigned';
  if (a) names.set(a.accountId, a.displayName);
  if (!byPerson.has(key)) byPerson.set(key, []);
  byPerson.get(key).push({ i, label });
};
for (const i of done) add(i, '✅ Done');
for (const i of review) if (!doneKeys.has(i.key)) add(i, `🔍 ${REVIEW_STATUS}${i.fields.status.name === REVIEW_STATUS ? '' : ` (giờ: ${i.fields.status.name})`}`);

const link = (key) => `[${key}](${JIRA_BASE_URL}/browse/${key})`;
const text = (content) => ({ type: 10, content });
const active = [], idle = [];
for (const [accountId, items] of byPerson) {
  const who = accountId === 'unassigned' ? '**Chưa giao**'
    : userMap[accountId] ? `<@${userMap[accountId]}>` : `**${names.get(accountId) ?? (await displayName(accountId))}**`;
  if (items.length)
    active.push([`👤 ${who}`, ...items.map(({ i, label }) => `**${link(i.key)}** ${i.fields.summary}\n└ ${label}`)].join('\n'));
  else idle.push(`👤 ${who}\n└ 😴 Hôm nay chưa có task Done hay In Review`);
}

const containers = [];
const chunked = (title, color, items) => {
  let cur = [text(`### ${title}`)], len = 0;
  for (const it of items) {
    if (len + it.length > 3000 || cur.length >= 30) { containers.push({ type: 17, accent_color: color, components: cur }); cur = []; len = 0; }
    cur.push(text(it)); len += it.length;
  }
  containers.push({ type: 17, accent_color: color, components: cur });
};
const reviewCount = review.filter((i) => !doneKeys.has(i.key)).length;
if (active.length) chunked(`📈 Tiến độ hôm nay · ${done.length} Done · ${reviewCount} ${REVIEW_STATUS}`, 0x57f287, active);
if (idle.length) chunked(`😴 Chưa có tiến độ (${idle.length})`, 0x99aab5, idle);

const header = text(`## 🌙 Tổng kết ngày ${fmtDate(today)}`);
const count = (c) => 1 + c.components.length;
const chars = (c) => c.components.reduce((n, t) => n + t.content.length, 0);
const messages = [];
let batch = [header], n = 1, size = header.content.length;
for (const c of containers) {
  if (n + count(c) > 40 || size + chars(c) > 3800) { messages.push(batch); batch = []; n = 0; size = 0; }
  batch.push(c); n += count(c); size += chars(c);
}
if (batch.length) messages.push(batch);

for (const components of messages) {
  const res = await fetch(`${DISCORD_WEBHOOK_JIRA}?wait=true&with_components=true`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ flags: 1 << 15, components, allowed_mentions: { parse: [] } }),
  });
  if (!res.ok) throw new Error(`Discord ${res.status}: ${await res.text()}`);
  console.log('Discord message id:', (await res.json()).id);
}
console.log(`Đã gửi tổng kết: ${done.length} Done, ${reviewCount} ${REVIEW_STATUS}, ${idle.length} người chưa có tiến độ.`);
