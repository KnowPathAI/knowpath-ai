import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const directory = dirname(fileURLToPath(import.meta.url))
const env = { ...process.env }
// Test the committed sample, independent of a developer's shell credentials or .env.
for (const line of readFileSync(join(directory, '.env.example'), 'utf8').split('\n')) {
  const key = line.match(/^([A-Z][A-Z0-9_]*)=/)?.[1]
  if (key) delete env[key]
}
const args = [
  'compose', '--project-directory', directory,
  '--env-file', join(directory, '.env.example'),
  '-f', join(directory, 'docker-compose.yml'),
]
const run = (extra, overrides = {}) => execFileSync('docker', [...args, ...extra], {
  env: { ...env, ...overrides }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
})
const base = JSON.parse(run(['config', '--format', 'json']))
const all = JSON.parse(run(['--profile', 'ollama', 'config', '--format', 'json']))
assert.equal(run(['config', '--services']).trim().split(/\r?\n/).length, 5)
assert.equal(run(['--profile', 'ollama', 'config', '--services']).trim().split(/\r?\n/).length, 6)
assert.equal(Object.keys(all.services).length, 6)
for (const [name, service] of Object.entries(all.services)) {
  assert.equal(service.restart, 'no', `${name}: start only on request`)
  assert.ok(service.healthcheck?.test?.length, `${name}: healthcheck is required`)
  assert.ok(service.volumes?.some((v) => v.type === 'volume'), `${name}: persistent volume is required`)
  assert.ok(!service.image.endsWith(':latest'), `${name}: pin the image release`)
  for (const port of service.ports ?? []) assert.equal(port.host_ip, '127.0.0.1', `${name}: loopback only`)
}
assert.equal(all.services.minio.build, undefined, 'default startup must not compile MinIO')
assert.match(all.services.minio.image, /^ghcr\.io\/knowpathai\/minio:RELEASE\.2025-10-15T17-29-55Z@sha256:[a-f0-9]{64}$/)
assert.equal(base.services.postgres.environment.POSTGRES_USER, 'knowpath')
const changed = JSON.parse(run(['config', '--format', 'json'], {
  POSTGRES_PORT: '25499', DB_USERNAME: 'compose-review', DB_PASSWORD: 'local-test-only',
}))
assert.equal(changed.services.postgres.ports[0].published, '25499')
assert.equal(changed.services.postgres.environment.POSTGRES_USER, 'compose-review')
assert.equal(changed.services.postgres.environment.POSTGRES_PASSWORD, 'local-test-only')
for (const key of ['DB_PASSWORD', 'RABBITMQ_PASSWORD', 'MINIO_ROOT_PASSWORD']) {
  const result = spawnSync('docker', [...args, 'config', '--quiet'], {
    env: { ...env, [key]: '' }, encoding: 'utf8',
  })
  assert.notEqual(result.status, 0, `${key}: reject an empty required password`)
  assert.match(result.stderr, new RegExp(key))
}
console.log('Compose contracts passed: profiles, health, storage, loopback, restart, pinned MinIO, overrides and passwords.')

if (process.argv.includes('--runtime')) {
  const rabbit = all.services.rabbitmq
  assert.equal(rabbit.healthcheck.test[0], 'CMD-SHELL')
  // A healthcheck can run before broker startup finishes. It must not create
  // a root-owned cookie that prevents the rabbitmq user from starting the node.
  const owner = execFileSync('docker', [
    'run', '--rm', '--entrypoint', 'sh', rabbit.image, '-ec',
    `{ ${rabbit.healthcheck.test[1]}; } >/dev/null 2>&1 || true\nstat -c %U /var/lib/rabbitmq/.erlang.cookie`,
  ], { encoding: 'utf8', env }).trim()
  assert.equal(owner, 'rabbitmq', 'an early healthcheck must create a broker-owned cookie')
  console.log('RabbitMQ runtime regression passed: early healthcheck cookie belongs to rabbitmq.')
}
