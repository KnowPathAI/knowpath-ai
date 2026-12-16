import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { after, test } from 'node:test'

const scripts = dirname(fileURLToPath(import.meta.url))
const directory = mkdtempSync(join(tmpdir(), 'kpa-ci-test-'))
const git = (...args) => execFileSync('git', args, { cwd: directory, encoding: 'utf8', stdio: 'pipe' }).trim()
const commit = () => {
  git('add', '.')
  git('-c', 'user.name=CI test', '-c', 'user.email=ci-test@example.invalid',
    'commit', '--quiet', '-m', 'test(repo): create CI fixture')
  return git('rev-parse', 'HEAD')
}
const add = file => {
  const target = join(directory, file)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, 'fixture\n')
  return commit()
}

git('init', '--quiet')
const base = add('README.md')
const docs = add('docs/example.md')
const web = add('apps/web/src/example.ts')
const core = add('services/core/src/Example.java')
const ai = add('services/ai/app/example.py')
const shared = add('.github/workflows/example.yml')
git('mv', 'services/core/src/Example.java', 'services/ai/app/renamed.py')
const renamed = commit()
git('rm', 'apps/web/src/example.ts')
const deleted = commit()

after(() => {
  assert.ok(resolve(directory).startsWith(resolve(tmpdir()) + sep))
  rmSync(directory, { recursive: true, force: true })
})

function detect(from, to, event = 'pull_request', branch = 'dev') {
  const output = join(directory, 'outputs.txt')
  writeFileSync(output, '')
  const result = spawnSync(process.execPath, [join(scripts, 'ci-changes.mjs')], {
    cwd: directory,
    encoding: 'utf8',
    env: { ...process.env, CI_EVENT: event, CI_BASE_REF: branch,
      CI_BASE_SHA: from, CI_HEAD_SHA: to, GITHUB_OUTPUT: output },
  })
  assert.equal(result.status, 0, result.stderr)
  return Object.fromEntries(readFileSync(output, 'utf8').trim().split('\n').map(line => line.split('=')))
}

const none = { web: 'false', core: 'false', ai: 'false' }
const all = { web: 'true', core: 'true', ai: 'true' }
test('docs-only PR skips application jobs', () => assert.deepEqual(detect(base, docs), none))
test('web change selects web', () => assert.deepEqual(detect(docs, web), { ...none, web: 'true' }))
test('core change selects core', () => assert.deepEqual(detect(web, core), { ...none, core: 'true' }))
test('AI change selects AI', () => assert.deepEqual(detect(core, ai), { ...none, ai: 'true' }))
test('shared CI change selects all', () => assert.deepEqual(detect(ai, shared), all))
test('cross-service rename selects source and destination', () =>
  assert.deepEqual(detect(shared, renamed), { ...none, core: 'true', ai: 'true' }))
test('deleted file selects its service', () =>
  assert.deepEqual(detect(renamed, deleted), { ...none, web: 'true' }))
for (const event of ['push', 'schedule', 'workflow_dispatch']) {
  test(`${event} selects all`, () => assert.deepEqual(detect('', '', event), all))
}
test('main PR selects all', () => assert.deepEqual(detect(base, docs, 'pull_request', 'main'), all))
test('invalid comparison SHA fails', () => assert.throws(() => detect('invalid', docs)))

const passing = {
  CHANGES_RESULT: 'success', GITLEAKS_RESULT: 'success',
  WEB_REQUIRED: 'true', CORE_REQUIRED: 'false', AI_REQUIRED: 'true',
  WEB_RESULT: 'success', CORE_RESULT: 'skipped', AI_RESULT: 'success',
}
function gate(overrides = {}) {
  return spawnSync(process.execPath, [join(scripts, 'check-ci.mjs')], {
    encoding: 'utf8', env: { ...process.env, ...passing, ...overrides },
  }).status
}
test('gate accepts successful required jobs and intentional skips', () => assert.equal(gate(), 0))
test('gate accepts docs-only intentional skips', () => assert.equal(gate({
  WEB_REQUIRED: 'false', AI_REQUIRED: 'false', WEB_RESULT: 'skipped', AI_RESULT: 'skipped',
}), 0))
for (const outcome of ['failure', 'cancelled', 'skipped']) {
  test(`gate rejects required job ${outcome}`, () => assert.notEqual(gate({ WEB_RESULT: outcome }), 0))
  test(`gate rejects secret scan ${outcome}`, () => assert.notEqual(gate({ GITLEAKS_RESULT: outcome }), 0))
}
test('gate rejects change detection failure', () => assert.notEqual(gate({ CHANGES_RESULT: 'failure' }), 0))
test('gate rejects missing change detection output', () => assert.notEqual(gate({ WEB_REQUIRED: '' }), 0))
