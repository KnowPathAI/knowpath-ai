import assert from 'node:assert/strict'

assert.equal(process.env.CHANGES_RESULT, 'success', 'Change detection must succeed')
assert.equal(process.env.GITLEAKS_RESULT, 'success', 'Secret scanning must succeed')

for (const service of ['WEB', 'CORE', 'AI']) {
  const required = process.env[`${service}_REQUIRED`]
  assert.ok(['true', 'false'].includes(required), `${service}: missing change detection output`)
  const expected = required === 'true' ? 'success' : 'skipped'
  assert.equal(process.env[`${service}_RESULT`], expected, `${service}: required CI did not pass`)
}

console.log('All applicable lint, test, build and secret checks passed')
