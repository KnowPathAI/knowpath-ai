import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { checkGuard, isProtectedFile } from './claude-hooks.mjs'

const script = fileURLToPath(new URL('./claude-hooks.mjs', import.meta.url))

test('protects .env files and keys but allows .env.example', () => {
  for (const path of ['.env', '.ENV', 'services/core/.Env.Local', 'services/core/.env.local', 'infra/.env.production', 'keys/server.pem', 'a/b/SERVER.KEY', 'a/b/server.key', 'id_rsa']) {
    assert.equal(isProtectedFile(path), true, path)
  }
  for (const path of ['infra/.env.example', 'infra/.ENV.EXAMPLE', 'apps/web/src/env.ts', 'docs/README.md', 'scripts/env-check.mjs']) {
    assert.equal(isProtectedFile(path), false, path)
  }
})

test('guard returns a message for the agent when editing .env', () => {
  assert.match(checkGuard({ tool_name: 'Edit', tool_input: { file_path: '/repo/.env', new_string: 'A=1' } }), /\.env\.example/)
  assert.equal(checkGuard({ tool_name: 'Write', tool_input: { file_path: 'infra/.env.example', content: 'DB_PASSWORD=' } }), null)
  assert.equal(checkGuard({ tool_name: 'Bash', tool_input: { command: 'ls' } }), null)
})

test('guard command exits 2 on .env and 0 on a normal file', () => {
  const run = file_path =>
    spawnSync('node', [script, 'guard'], { input: JSON.stringify({ tool_name: 'Edit', tool_input: { file_path, new_string: 'x' } }), encoding: 'utf8' })
  const blocked = run('.env')
  assert.equal(blocked.status, 2)
  assert.match(blocked.stderr, /Blocked/)
  assert.equal(run('docs/README.md').status, 0)
  assert.equal(run('infra/.env.example').status, 0)
})

test('protects the hook itself and the agent settings so the agent cannot switch the hook off', () => {
  for (const path of ['.claude/settings.json', '/repo/.claude/settings.local.json', 'C:\\repo\\.CLAUDE\\Settings.json', 'scripts/claude-hooks.mjs', '/repo/scripts/Claude-Hooks.mjs']) {
    assert.equal(isProtectedFile(path), true, path)
  }
  assert.equal(isProtectedFile('scripts/claude-hooks.test.mjs'), false)
  assert.equal(isProtectedFile('.claude/skills/review-task/SKILL.md'), false)
})

test('protects the hook files and .env when the path has . or .. segments or backslashes', () => {
  const paths = [
    '.claude/./settings.json',
    './.claude/settings.json',
    '.claude/settings.json/.',
    'scripts/./claude-hooks.mjs',
    'a/../.claude/settings.json',
    'scripts/x/../claude-hooks.mjs',
    '/repo/./scripts/claude-hooks.mjs',
    '/repo/sub/../.claude/settings.local.json',
    'C:\\repo\\.claude\\.\\settings.json',
    '.claude\\..\\.claude\\settings.json',
    'infra/./.env',
    'infra/x/../.env.production',
    'keys/./server.pem',
  ]
  for (const path of paths) {
    assert.equal(isProtectedFile(path), true, path)
    assert.match(checkGuard({ tool_input: { file_path: path } }) ?? '', /^Blocked/, path)
  }
  for (const path of ['.claude/./skills/review-task/SKILL.md', 'scripts/./claude-hooks.test.mjs', 'a/../docs/README.md', 'infra/./.env.example']) {
    assert.equal(isProtectedFile(path), false, path)
    assert.equal(checkGuard({ tool_input: { file_path: path } }), null, path)
  }
})

test('guard command exits 2 on a path with . segments and 0 on a normal file', () => {
  const run = file_path =>
    spawnSync('node', [script, 'guard'], { input: JSON.stringify({ tool_name: 'Edit', tool_input: { file_path } }), encoding: 'utf8' })
  assert.equal(run('.claude/./settings.json').status, 2)
  assert.equal(run('scripts/./claude-hooks.mjs').status, 2)
  assert.equal(run('a/../.claude/settings.json').status, 2)
  assert.equal(run('docs/./README.md').status, 0)
})

test('guard command exits 2 when the hook input is not valid JSON', () => {
  const result = spawnSync('node', [script, 'guard'], { input: '{not json', encoding: 'utf8' })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /JSON/)
})
