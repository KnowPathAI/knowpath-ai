import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, sep } from 'node:path'

const scanner = process.argv[2] ?? 'gitleaks'
const directory = mkdtempSync(join(tmpdir(), 'kpa-gitleaks-'))
const git = (...args) => execFileSync('git', args, { cwd: directory, stdio: 'pipe' })

try {
  git('init', '--quiet')
  writeFileSync(join(directory, 'README.md'), 'Disposable scanner acceptance test.\n')
  git('add', '.')
  git('-c', 'user.name=CI test', '-c', 'user.email=ci-test@example.invalid',
    'commit', '--quiet', '-m', 'chore(repo): initialize scanner test')

  const clean = spawnSync(scanner, ['git', directory, '--redact', '--no-banner', '--log-opts=HEAD'], { encoding: 'utf8' })
  assert.equal(clean.status, 0, 'Clean Git history must pass')

  // Generated, nonfunctional test token; never stored in the project history.
  writeFileSync(join(directory, 'fake.env'), `github_token=${'ghp_' + randomBytes(18).toString('hex')}\n`)
  git('add', '.')
  git('-c', 'user.name=CI test', '-c', 'user.email=ci-test@example.invalid',
    'commit', '--quiet', '-m', 'test(repo): add synthetic secret')
  git('rm', '--quiet', 'fake.env')
  git('-c', 'user.name=CI test', '-c', 'user.email=ci-test@example.invalid',
    'commit', '--quiet', '-m', 'test(repo): remove synthetic secret')

  const report = join(directory, 'report.json')
  const leak = spawnSync(scanner, [
    'git', directory, '--redact', '--no-banner', '--log-opts=HEAD',
    '--report-format=json', `--report-path=${report}`,
  ], { encoding: 'utf8' })
  assert.equal(leak.status, 1, 'A committed secret must fail even after deletion')
  assert.ok(JSON.parse(readFileSync(report, 'utf8')).some(finding => finding.RuleID === 'github-pat'))
  console.log('PASS: clean history accepted; committed synthetic secret detected after deletion')
} finally {
  assert.ok(resolve(directory).startsWith(resolve(tmpdir()) + sep))
  rmSync(directory, { recursive: true, force: true })
}
