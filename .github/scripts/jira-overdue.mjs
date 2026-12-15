// Nhắc task Jira quá hạn / hạn hôm nay lên Discord.
// Env: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN, DISCORD_WEBHOOK_JIRA,
//      DISCORD_USER_MAP_JIRA (JSON: Jira accountId -> Discord user ID),
//      PM_DISCORD_ID, JIRA_PROJECT (mặc định SCRUM),
//      SAMPLE=1 (tùy chọn: gắn nhãn [MẪU] và không ping ai).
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
  `**[${i.key}](<${JIRA_BASE_URL}/browse/${i.key}>)** ${i.fields.summary}\n└ ${mention(i.fields.assignee)} · ${extra} · ${i.fields.status.name}`;

const base = `project = ${JIRA_PROJECT} AND statusCategory != Done`;
const [overdue, dueToday] = await Promise.all([
  searchIssues(`${base} AND duedate < startOfDay() ORDER BY duedate ASC, key ASC`),
  searchIssues(`${base} AND duedate >= startOfDay() AND duedate <= endOfDay() ORDER BY key ASC`),
]);

if (overdue.length === 0 && dueToday.length === 0) {
  console.log('Không có task quá hạn hay hạn hôm nay, không gửi.');
  process.exit(0);
}

// Mỗi phần tử là một khối (tiêu đề hoặc 1 task); các khối cách nhau 1 dòng trống.
const blocks = [
  `${SAMPLE ? '**[MẪU]** ' : ''}⏰ **Nhắc hạn task · ${fmtDate(today)}**${PM_DISCORD_ID ? ` · PM <@${PM_DISCORD_ID}>` : ''}`,
];
if (overdue.length) {
  blocks.push(`🔴 **QUÁ HẠN (${overdue.length})**`);
  for (const i of overdue) blocks.push(block(i, `trễ **${daysBetween(i.fields.duedate, today)} ngày**`));
}
if (dueToday.length) {
  blocks.push(`🟡 **HẠN HÔM NAY (${dueToday.length})**`);
  for (const i of dueToday) blocks.push(block(i, 'hạn hôm nay'));
}

// Discord giới hạn 2000 ký tự/tin: tách theo khối, không cắt giữa một task.
const chunks = [];
let cur = '';
for (const b of blocks) {
  if (cur && (cur + '\n\n' + b).length > 1900) { chunks.push(cur); cur = b; }
  else cur = cur ? `${cur}\n\n${b}` : b;
}
if (cur) chunks.push(cur);

for (const content of chunks) {
  const res = await fetch(DISCORD_WEBHOOK_JIRA, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content,
      // Discord chỉ báo mỗi người 1 lần cho mỗi tin dù được nhắc ở nhiều dòng.
      allowed_mentions: SAMPLE ? { parse: [] } : { parse: ['users'] },
      flags: 4, // SUPPRESS_EMBEDS: không hiện preview link
    }),
  });
  if (!res.ok) throw new Error(`Discord ${res.status}: ${await res.text()}`);
}
console.log(`Đã gửi: ${overdue.length} quá hạn, ${dueToday.length} hạn hôm nay (${chunks.length} tin).`);
