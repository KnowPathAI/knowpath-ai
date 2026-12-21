// Báo kết quả review cho PR đang CONFLICT.
// GitHub không chạy workflow pull_request_review khi PR conflict (không có bản _target), nên discord-pr-review
// không báo được. Script này hỏi GitHub mỗi lượt (được gọi chung lượt với jira-in-review, 1 phút/lần):
// PR mở, không draft, mergeable_state = dirty, có review Approved / Changes requested từ lượt trước đến giờ.
// PR không conflict đã có discord-pr-review lo, không báo ở đây để tránh trùng.
// Mốc "từ lượt trước" lấy từ lần chạy gần nhất của workflow SINCE_WORKFLOW, nên không cần lưu trạng thái.
// Tin vào kênh Discord riêng của chủ PR (DISCORD_WEBHOOKS), chưa có thì rơi về kênh chung DISCORD_WEBHOOK_PR.
// Env: DISCORD_WEBHOOKS, DISCORD_WEBHOOK_PR, DISCORD_USER_MAP, GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_RUN_ID,
//      SINCE_WORKFLOW (mặc định jira-in-review.yml), FALLBACK_MINUTES (mặc định 5), SAMPLE=1 (không ping).
import { parseJson, postDiscord, routeToPeople } from './notify-route.mjs';

const {
  DISCORD_WEBHOOKS,
  DISCORD_WEBHOOK_PR,
  DISCORD_USER_MAP = '{}',
  PERSON_NAME_MAP = '{}',
  GITHUB_TOKEN,
  GITHUB_REPOSITORY,
  GITHUB_RUN_ID,
  SINCE_WORKFLOW = 'jira-in-review.yml',
  FALLBACK_MINUTES = '5',
  SAMPLE,
} = process.env;

for (const [k, v] of Object.entries({ GITHUB_TOKEN, GITHUB_REPOSITORY })) {
  if (!v) { console.error(`Thiếu biến môi trường ${k}`); process.exit(1); }
}

const userMap = parseJson(DISCORD_USER_MAP);
const webhooks = parseJson(DISCORD_WEBHOOKS);
const nameMap = parseJson(PERSON_NAME_MAP);
const who = (login) => (userMap[login] ? `<@${userMap[login]}>` : nameMap[login] ?? login);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function gh(path) {
  const res = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}${path}`, {
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status} ${path}: ${await res.text()}`);
  return res.json();
}

// Mốc bắt đầu của lượt trước (lượt hiện tại bị loại), chặn trên 15 phút để không báo lại tin cũ khi lịch bị ngắt.
async function sinceMs() {
  const fallback = Date.now() - Number(FALLBACK_MINUTES) * 60_000;
  const { workflow_runs = [] } = await gh(`/actions/workflows/${SINCE_WORKFLOW}/runs?per_page=5&status=completed`);
  const prev = workflow_runs.find((r) => String(r.id) !== String(GITHUB_RUN_ID));
  const t = prev ? Date.parse(prev.run_started_at ?? prev.created_at) : fallback;
  return Math.max(t, Date.now() - 15 * 60_000);
}

// mergeable_state được GitHub tính chậm: lần đầu có thể là "unknown", hỏi lại một lần sau vài giây.
async function mergeState(number) {
  let pr = await gh(`/pulls/${number}`);
  if (pr.mergeable === null) { await sleep(4000); pr = await gh(`/pulls/${number}`); }
  return pr;
}

async function send(content, login) {
  const [target] = routeToPeople({ webhooks, kind: 'github', keys: [login], fallbackUrl: DISCORD_WEBHOOK_PR });
  if (!target) {
    console.log(`::warning::${login} chưa có kênh Discord riêng và không có kênh chung, bỏ qua.`);
    return;
  }
  await postDiscord(target.url, content, { ping: !SAMPLE });
  console.log('Đã gửi:', content);
}

const since = await sinceMs();
const open = await gh('/pulls?state=open&per_page=50');

for (const listed of open) {
  if (listed.draft || listed.head.repo?.full_name !== GITHUB_REPOSITORY) continue;
  const reviews = (await gh(`/pulls/${listed.number}/reviews?per_page=100`)).filter(
    (r) => r.submitted_at && Date.parse(r.submitted_at) >= since && ['APPROVED', 'CHANGES_REQUESTED'].includes(r.state) && r.user?.type !== 'Bot' && r.user?.login !== listed.user.login,
  );
  if (reviews.length === 0) continue;

  const pr = await mergeState(listed.number);
  if (pr.mergeable_state !== 'dirty') continue; // không conflict: discord-pr-review đã báo

  const prLink = `[#${pr.number} ${pr.title}](<${pr.html_url}>)`;
  for (const r of reviews) {
    const link = `[Xem nhận xét](<${r.html_url}>)`;
    const head = r.state === 'APPROVED' ? '✅ **Đã approve**' : '🔁 **Yêu cầu sửa**';
    await send([
      `${head} · ${who(pr.user.login)}`,
      prLink,
      `└ 👤 Reviewer: ${who(r.user.login)}${r.body || r.state === 'CHANGES_REQUESTED' ? ` · 💬 ${link}` : ''}`,
      `└ ⚠️ PR đang conflict với \`${pr.base.ref}\`, cần merge hoặc rebase trước khi merge`,
    ].join('\n'), pr.user.login);
  }
}
