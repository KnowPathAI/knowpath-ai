// Chọn nơi gửi thông báo: kênh Discord riêng của từng người, kênh chung khi người đó chưa có kênh, và Slack.
// Dùng chung cho pr-review-notify, pr-conflict-review-poll và jira-in-review.

export function parseJson(text, fallback = {}) {
  try {
    return text ? JSON.parse(text) : fallback;
  } catch {
    return fallback;
  }
}

// DISCORD_WEBHOOKS = {"github": {"<login>": url}, "jira": {"<accountId>": url}}
export function personalWebhook(webhooks, kind, key) {
  return webhooks?.[kind]?.[key] || null;
}

// Mỗi người có kênh riêng thì nhận tin riêng; người chưa có kênh gom vào kênh chung (nếu có) thành một tin.
// Trả về [{ url, keys }] để gửi mỗi url một tin, ping các `keys` của url đó.
export function routeToPeople({ webhooks, kind, keys, fallbackUrl }) {
  const byUrl = new Map();
  for (const key of new Set(keys.filter(Boolean))) {
    const url = personalWebhook(webhooks, kind, key) || fallbackUrl;
    if (!url) continue;
    byUrl.set(url, [...(byUrl.get(url) ?? []), key]);
  }
  return [...byUrl].map(([url, list]) => ({ url, keys: list }));
}

// Phân loại một lần đổi trạng thái Jira. `done` mang theo fromReview: chỉ Done đi từ In Review mới là "được duyệt".
export function classifyStatusChange(from, to, reviewStatus = 'In Review') {
  if (to === reviewStatus) return { kind: 'inReview' };
  if (from === reviewStatus && to === 'In Progress') return { kind: 'changes' };
  if (to === 'Done') return { kind: 'done', fromReview: from === reviewStatus };
  return null;
}

// Slack mrkdwn: chỉ & < > cần thoát.
export const slackEscape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function postDiscord(url, content, { ping = true } = {}) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: content.slice(0, 2000), allowed_mentions: { parse: ping ? ['users'] : [] }, flags: 4 }),
  });
  if (!res.ok) throw new Error(`Discord ${res.status}: ${await res.text()}`);
}

export async function postSlack(url, text) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: text.slice(0, 3000), unfurl_links: false }),
  });
  if (!res.ok) throw new Error(`Slack ${res.status}: ${await res.text()}`);
}
