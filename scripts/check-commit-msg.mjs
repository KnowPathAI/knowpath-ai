// Validates the first line of a commit message: type(scope): description
import { readFileSync } from 'node:fs'

const types = ['feat', 'fix', 'docs', 'refactor', 'test', 'chore']
const scopes = ['core', 'ai', 'web', 'infra', 'docs', 'repo', 'evals', 'prompts']
const pattern = new RegExp(`^(${types.join('|')})\\((${scopes.join('|')})\\): \\S.{0,99}$`)

const subject = readFileSync(process.argv[2], 'utf8').split('\n')[0].trim()

if (/^(Merge|Revert) /.test(subject) || pattern.test(subject)) process.exit(0)

console.error(`Invalid commit message: "${subject}"`)
console.error('Expected: type(scope): description  (subject up to 100 chars)')
console.error(`  type  : ${types.join(', ')}`)
console.error(`  scope : ${scopes.join(', ')}`)
process.exit(1)
