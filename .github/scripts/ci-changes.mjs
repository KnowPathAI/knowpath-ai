import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'

const event = process.env.CI_EVENT
const base = process.env.CI_BASE_SHA
const head = process.env.CI_HEAD_SHA
const runAll = event !== 'pull_request' || process.env.CI_BASE_REF === 'main'
const result = { web: runAll, core: runAll, ai: runAll }

if (!runAll) {
  for (const sha of [base, head]) {
    if (!/^[a-f0-9]{40}$/.test(sha ?? '')) throw new Error('Invalid comparison SHA')
  }
  const files = execFileSync('git', ['diff', '--no-renames', '--name-only', '-z', base, head], {
    encoding: 'utf8',
  }).split('\0').filter(Boolean)

  for (const file of files) {
    if (/^(\.github\/|scripts\/|package(?:-lock)?\.json$|lefthook\.yml$|\.editorconfig$|\.gitattributes$|docs\/rules\/coding-rules\.md$)/.test(file)) {
      result.web = result.core = result.ai = true
    }
    if (file.startsWith('apps/web/')) result.web = true
    if (file.startsWith('services/core/')) result.core = true
    if (file.startsWith('services/ai/')) result.ai = true
  }
}

for (const [service, enabled] of Object.entries(result)) {
  appendFileSync(process.env.GITHUB_OUTPUT, `${service}=${enabled}\n`)
}
console.log(JSON.stringify(result))
