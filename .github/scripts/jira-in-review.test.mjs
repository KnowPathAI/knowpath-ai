import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const scripts = dirname(fileURLToPath(import.meta.url))
const DANG = { accountId: 'jira-dang', displayName: 'Hải Đăng' }
const KHOA = { accountId: 'jira-khoa', displayName: 'Khoa' }
const NGUYEN = { accountId: 'jira-nguyen', displayName: 'Nguyên' }

// A tiny Jira plus a Discord and Slack in one local server. `issues` maps key -> { status, from, assignee, reviewers }.
async function start(issues) {
  const sent = []
  const props = {}
  const server = createServer((req, res) => {
    let body = ''
    req.on('data', (c) => (body += c))
    req.on('end', () => {
      const url = new URL(req.url, 'http://x')
      const json = (data) => res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(data))
      if (url.pathname === '/rest/api/3/search/jql')
        return json({
          names: { customfield_1: 'Reviewer' },
          issues: Object.entries(issues).map(([key, i]) => ({
            key,
            fields: { summary: `Task ${key}`, status: { name: i.status }, assignee: i.assignee, customfield_1: i.reviewers },
          })),
        })
      const log = url.pathname.match(/issue\/([^/]+)\/changelog/)
      if (log) {
        const i = issues[log[1]]
        return json({
          isLast: true,
          values: [{ id: '10', created: new Date().toISOString(), items: [{ field: 'status', fromString: i.from, toString: i.status }] }],
        })
      }
      const prop = url.pathname.match(/issue\/([^/]+)\/properties\/(.+)/)
      if (prop) {
        const key = `${prop[1]}:${prop[2]}`
        if (req.method === 'PUT') {
          props[key] = JSON.parse(body)
          return json({})
        }
        return key in props ? json({ value: props[key] }) : res.writeHead(404).end()
      }
      sent.push({ path: url.pathname, body: JSON.parse(body) })
      res.writeHead(204).end()
    })
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  return { server, sent, props, base: `http://127.0.0.1:${server.address().port}` }
}

function run(base) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [join(scripts, 'jira-in-review.mjs')], {
      env: {
        PATH: process.env.PATH,
        JIRA_BASE_URL: base,
        JIRA_EMAIL: 'a@b.c',
        JIRA_API_TOKEN: 't',
        DISCORD_WEBHOOKS: JSON.stringify({ jira: { 'jira-dang': `${base}/discord/dang`, 'jira-nguyen': `${base}/discord/nguyen` } }),
        DISCORD_WEBHOOK_JIRA: `${base}/discord/shared`,
        SLACK_WEBHOOK_JIRA: `${base}/slack/jira`,
        DISCORD_USER_MAP_JIRA: JSON.stringify({ 'jira-dang': '111', 'jira-nguyen': '222', 'jira-khoa': '333' }),
        PM_DISCORD_ID: '999',
      },
      stdio: 'ignore',
    }).on('exit', resolve)
    return child
  })
}

test('entering In Review pings each reviewer in their own channel and posts to Slack', async () => {
  const { server, sent, base } = await start({
    'SCRUM-1': { status: 'In Review', from: 'In Progress', assignee: NGUYEN, reviewers: [DANG, KHOA] },
  })
  await run(base)
  server.close()
  assert.deepEqual(sent.map((s) => s.path).sort(), ['/discord/dang', '/discord/shared', '/slack/jira'])
  const dang = sent.find((s) => s.path === '/discord/dang').body.content
  assert.match(dang, /<@111>/)
  assert.doesNotMatch(dang, /<@333>/)
  assert.match(sent.find((s) => s.path === '/discord/shared').body.content, /<@333>/) // Khoa has no channel yet
  assert.match(sent.find((s) => s.path === '/slack/jira').body.text, /Task cần review/)
})

test('a task without a reviewer pings the PM in the shared channel', async () => {
  const { server, sent, base } = await start({ 'SCRUM-2': { status: 'In Review', from: 'In Progress', assignee: NGUYEN, reviewers: [] } })
  await run(base)
  server.close()
  const shared = sent.find((s) => s.path === '/discord/shared')
  assert.match(shared.body.content, /<@999>/)
  assert.match(shared.body.content, /chưa có reviewer/)
})

test('the same change is reported once', async () => {
  const { server, sent, base } = await start({
    'SCRUM-3': { status: 'In Review', from: 'In Progress', assignee: NGUYEN, reviewers: [DANG] },
  })
  await run(base)
  const first = sent.length
  await run(base)
  server.close()
  assert.ok(first >= 2)
  assert.equal(sent.length, first)
})

test('changes requested goes to the assignee channel only', async () => {
  const { server, sent, base } = await start({
    'SCRUM-4': { status: 'In Progress', from: 'In Review', assignee: NGUYEN, reviewers: [DANG] },
  })
  await run(base)
  server.close()
  assert.deepEqual(sent.map((s) => s.path), ['/discord/nguyen'])
  assert.match(sent[0].body.content, /Yêu cầu sửa task/)
})

test('Done from In Review tells the assignee and Slack; Done from elsewhere only Slack', async () => {
  const { server, sent, base } = await start({
    'SCRUM-5': { status: 'Done', from: 'In Review', assignee: NGUYEN, reviewers: [DANG] },
    'SCRUM-6': { status: 'Done', from: 'In Progress', assignee: NGUYEN, reviewers: [] },
  })
  await run(base)
  server.close()
  const to = (path) => sent.filter((s) => s.path === path)
  assert.equal(to('/discord/nguyen').length, 1)
  assert.match(to('/discord/nguyen')[0].body.content, /SCRUM-5/)
  assert.equal(to('/slack/jira').length, 2)
})

test('other status changes send nothing', async () => {
  const { server, sent, base } = await start({ 'SCRUM-7': { status: 'In Progress', from: 'To Do', assignee: NGUYEN, reviewers: [] } })
  await run(base)
  server.close()
  assert.deepEqual(sent, [])
})
