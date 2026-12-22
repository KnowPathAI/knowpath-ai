// Claude Code hook for this repo (wired in .claude/settings.json).
//   node scripts/claude-hooks.mjs guard   PreToolUse: block edits to .env, key files and the hook's own config (.env.example is allowed)
// It reads the hook JSON from stdin. Exit 2 sends stderr back to the agent, 0 lets the call through.
// It only sees file-edit tools; it cannot catch a shell command that overwrites a file.
import { readFileSync } from 'node:fs'
import { basename, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// File names are matched case-insensitively: Windows treats `.ENV` and `.env` as the same file.
const BLOCKED_NAMES = [/^\.env(\..+)?$/i, /^id_(rsa|ed25519|ecdsa)$/i, /\.(pem|key|p12|pfx|jks)$/i]
const ALLOWED_NAMES = [/^\.env\.example$/i]
// The hook and its wiring. If the agent could edit these it could switch the hook off.
const HOOK_FILES = [/(^|\/)\.claude\/settings(\.local)?\.json$/i, /(^|\/)scripts\/claude-hooks\.mjs$/i]

// Backslashes become slashes, then `.` and `..` segments are resolved, so `.claude/./settings.json` and
// `a/../.claude/settings.json` are checked as `.claude/settings.json`.
function normalizePath(filePath) {
  return posix.normalize(filePath.replaceAll('\\', '/'))
}

export function isProtectedFile(filePath) {
  const normalized = normalizePath(filePath)
  if (HOOK_FILES.some(re => re.test(normalized))) return true
  const name = basename(normalized)
  if (ALLOWED_NAMES.some(re => re.test(name))) return false
  return BLOCKED_NAMES.some(re => re.test(name))
}

// Returns a message when the call must be blocked, otherwise null.
export function checkGuard(input) {
  const toolInput = input.tool_input ?? {}
  const filePath = toolInput.file_path ?? toolInput.notebook_path ?? ''
  if (!filePath || !isProtectedFile(filePath)) return null
  const normalized = normalizePath(filePath)
  const name = basename(normalized)
  if (HOOK_FILES.some(re => re.test(normalized))) {
    return `Blocked: ${name} configures this guard. Ask the developer to change it by hand.`
  }
  return `Blocked: ${name} may hold secrets. Edit .env.example (placeholders only) and let the developer fill .env by hand.`
}

// A hook that cannot read its input must fail closed, not let the call through.
function readStdin() {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}')
  } catch {
    return null
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] !== 'guard') {
    console.error('Usage: node scripts/claude-hooks.mjs guard')
    process.exit(1)
  }
  const input = readStdin()
  if (input === null) {
    console.error('Blocked: the hook input is not valid JSON, so the guard cannot check this call.')
    process.exit(2)
  }
  const message = checkGuard(input)
  if (message) {
    console.error(message)
    process.exit(2)
  }
}
