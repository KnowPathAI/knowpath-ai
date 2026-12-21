import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { after, test } from 'node:test'
import { classifyStatusChange, routeToPeople, slackEscape } from './notify-route.mjs'

const scripts = dirname(fileURLToPath(import.meta.url))

test('classifyStatusChange recognises the three review events', () => {
  assert.deepEqual(classifyStatusChange('In Progress', 'In Review'), { kind: 'inReview' })
  assert.deepEqual(classifyStatusChange('In Review', 'In Progress'), { kind: 'changes' })
  assert.deepEqual(classifyStatusChange('In Review', 'Done'), { kind: 'done', fromReview: true })
  assert.deepEqual(classifyStatusChange('To Do', 'Done'), { kind: 'done', fromReview: false })
  assert.equal(classifyStatusChange('To Do', 'In Progress'), null)
  assert.equal(classifyStatusChange('In Review', 'To Do'), null)
})

test('routeToPeople sends each person to their own channel and the rest to the shared one', () => {
  const webhooks = { github: { a: 'https://a', b: 'https://b' } }
  assert.deepEqual(routeToPeople({ webhooks, kind: 'github', keys: ['a', 'b'], fallbackUrl: 'https://shared' }), [
    { url: 'https://a', keys: ['a'] },
    { url: 'https://b', keys: ['b'] },
  ])
  assert.deepEqual(routeToPeople({ webhooks, kind: 'github', keys: ['a', 'x', 'y'], fallbackUrl: 'https://shared' }), [
    { url: 'https://a', keys: ['a'] },
    { url: 'https://shared', keys: ['x', 'y'] },
  ])
  assert.deepEqual(routeToPeople({ webhooks, kind: 'github', keys: ['x'], fallbackUrl: undefined }), [])
  assert.deepEqual(routeToPeople({ webhooks: {}, kind: 'jira', keys: ['a', 'a'], fallbackUrl: 'https://shared' }), [{ url: 'https://shared', keys: ['a'] }])
})

test('slackEscape escapes the three characters Slack treats as markup', () => {
  assert.equal(slackEscape('a <b> & c'), 'a &lt;b&gt; &amp; c')
})

// End to end: run pr-review-notify.mjs against a local server that plays Discord and Slack.
const directory = mkdtempSync(join(tmpdir(), 'kpa-notify-test-'))
after(() => rmSync(directory, { recursive: true, force: true }))

async function run(eventName, payload) {
  const received = []
  const server = createServer((req, res) => {
    let body = ''
    req.on('data', (c) => (body += c))
    req.on('end', () => {
      received.push({ path: req.url, body: JSON.parse(body) })
      res.writeHead(204).end()
    })
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${server.address().port}`
  const eventPath = join(directory, `event-${Math.random().toString(36).slice(2)}.json`)
  writeFileSync(eventPath, JSON.stringify(payload))
  const code = await new Promise((resolve) => {
    const child = spawn(process.execPath, [join(scripts, 'pr-review-notify.mjs')], {
      env: {
        PATH: process.env.PATH,
        GITHUB_EVENT_NAME: eventName,
        GITHUB_EVENT_PATH: eventPath,
        DISCORD_WEBHOOKS: JSON.stringify({ github: { dang: `${base}/discord/dang`, nguyen: `${base}/discord/nguyen` } }),
        DISCORD_WEBHOOK_PR: `${base}/discord/shared`,
        SLACK_WEBHOOK_GITHUB: `${base}/slack/github`,
        DISCORD_USER_MAP: JSON.stringify({ dang: '111', nguyen: '222' }),
        PERSON_NAME_MAP: JSON.stringify({ nguyen: 'Từ Phúc Nguyên', dang: 'Hải Đăng' }),
      },
      stdio: 'ignore',
    })
    child.on('exit', resolve)
  })
  server.close()
  return { code, received }
}

const pr = (extra = {}) => ({
  number: 7,
  title: 'feat(web): a <b> thing',
  html_url: 'https://github.com/o/r/pull/7',
  draft: false,
  user: { login: 'nguyen' },
  head: { ref: 'nguyen/feat-x' },
  body: 'Refs: SCRUM-308',
  requested_reviewers: [{ login: 'dang' }],
  ...extra,
})

test('a new PR goes to Slack only', async () => {
  const { code, received } = await run('pull_request_target', { action: 'opened', pull_request: pr() })
  assert.equal(code, 0)
  assert.deepEqual(received.map((r) => r.path), ['/slack/github'])
  assert.match(received[0].body.text, /PR mới/)
  assert.match(received[0].body.text, /a &lt;b&gt; thing/)
  assert.match(received[0].body.text, /SCRUM-308/)
  assert.match(received[0].body.text, /Từ Phúc Nguyên/)
  assert.match(received[0].body.text, /Hải Đăng/)
  assert.doesNotMatch(received[0].body.text, /nguyen|dang/)
})

test('a draft PR sends nothing', async () => {
  const { received } = await run('pull_request_target', { action: 'opened', pull_request: pr({ draft: true }) })
  assert.deepEqual(received, [])
})

test('requesting a reviewer pings them in their own channel and nowhere else', async () => {
  const { received } = await run('pull_request_target', {
    action: 'review_requested',
    pull_request: pr(),
    requested_reviewer: { login: 'dang', type: 'User' },
  })
  assert.deepEqual(received.map((r) => r.path), ['/discord/dang'])
  assert.match(received[0].body.content, /<@111>/)
})

test('a reviewer without their own channel falls back to the shared channel', async () => {
  const { received } = await run('pull_request_target', {
    action: 'review_requested',
    pull_request: pr(),
    requested_reviewer: { login: 'khoa', type: 'User' },
  })
  assert.deepEqual(received.map((r) => r.path), ['/discord/shared'])
})

test('ready for review pings every assigned reviewer separately and posts to Slack', async () => {
  const { received } = await run('pull_request_target', {
    action: 'ready_for_review',
    pull_request: pr({ requested_reviewers: [{ login: 'dang' }, { login: 'nguyen' }] }),
  })
  assert.deepEqual(received.map((r) => r.path).sort(), ['/discord/dang', '/discord/nguyen', '/slack/github'])
})

test('approve and request-changes go to the PR author channel, not the reviewer', async () => {
  for (const [state, text] of [['approved', /Đã approve/], ['changes_requested', /Yêu cầu sửa/]]) {
    const { received } = await run('pull_request_review', {
      action: 'submitted',
      pull_request: pr(),
      review: { state, html_url: 'https://github.com/o/r/pull/7#r1', body: 'x', user: { login: 'dang' } },
    })
    assert.deepEqual(received.map((r) => r.path), ['/discord/nguyen'])
    assert.match(received[0].body.content, text)
  }
})

test('a comment-only review and a self review send nothing', async () => {
  const comment = await run('pull_request_review', {
    action: 'submitted',
    pull_request: pr(),
    review: { state: 'commented', html_url: 'x', body: '', user: { login: 'dang' } },
  })
  assert.deepEqual(comment.received, [])
  const own = await run('pull_request_review', {
    action: 'submitted',
    pull_request: pr(),
    review: { state: 'approved', html_url: 'x', body: '', user: { login: 'nguyen' } },
  })
  assert.deepEqual(own.received, [])
})
