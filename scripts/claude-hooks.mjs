// Claude Code hook for this repo (wired in .claude/settings.json).
//   node scripts/claude-hooks.mjs guard   PreToolUse: block edits to .env and key files (.env.example is allowed)
// It reads the hook JSON from stdin. Exit 2 sends stderr back to the agent, 0 lets the call through.
// It only sees file-edit tools; it cannot catch a shell command that overwrites a file.
import { readFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const BLOCKED_NAMES = [/^\.env(\..+)?$/, /^id_(rsa|ed25519|ecdsa)$/, /\.(pem|key|p12|pfx|jks)$/]
const ALLOWED_NAMES = [/^\.env\.example$/]

export function isProtectedFile(filePath) {
  const name = basename(filePath)
  if (ALLOWED_NAMES.some(re => re.test(name))) return false
  return BLOCKED_NAMES.some(re => re.test(name))
}

// Returns a message when the call must be blocked, otherwise null.
export function checkGuard(input) {
  const toolInput = input.tool_input ?? {}
  const filePath = toolInput.file_path ?? toolInput.notebook_path ?? ''
  if (filePath && isProtectedFile(filePath)) {
    return `Blocked: ${basename(filePath)} may hold secrets. Edit .env.example (placeholders only) and let the developer fill .env by hand.`
  }
  return null
}

function readStdin() {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}')
  } catch {
    return {}
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] !== 'guard') {
    console.error('Usage: node scripts/claude-hooks.mjs guard')
    process.exit(1)
  }
  const message = checkGuard(readStdin())
  if (message) {
    console.error(message)
    process.exit(2)
  }
}
