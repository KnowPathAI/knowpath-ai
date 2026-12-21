import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiKeyRow } from '@/components/shared/api-key-row'
import { CodeBlock } from '@/components/shared/code-block'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { CopyButton } from '@/components/shared/copy-button'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { useDemoState } from '@/lib/demo-state'
import { MCP_ENDPOINT, mcpTokens, type McpToken } from '@/mocks/qa-admin'
import { CreateTokenDialog, type NewToken } from '../components/create-token-dialog'

const configSample = `{
  "mcpServers": {
    "knowpath": {
      "url": "${MCP_ENDPOINT}",
      "headers": { "Authorization": "Bearer <your token>" }
    }
  }
}`

const scopeLabel = (scope: McpToken['scope']) => (scope === 'read' ? 'Read only' : 'Read and write')
const expiryLabel = (expiry: string) => (expiry === 'never' ? 'Never expires' : `Expires in ${expiry} days`)

export function McpTokensPage() {
  const { state: demo, clear } = useDemoState()
  const [tokens, setTokens] = useState<McpToken[]>(mcpTokens)
  const [creating, setCreating] = useState(false)
  const [revoking, setRevoking] = useState<McpToken>()
  const [message, setMessage] = useState<string>()
  const rows = demo === 'empty' ? [] : tokens

  const create = (token: NewToken) =>
    setTokens((all) => [
      {
        id: `tk${Date.now()}`,
        name: token.name,
        scope: token.scope,
        preview: `${token.secret.slice(0, 13)}••••${token.secret.slice(-4)}`,
        lastUsed: 'Never used',
        expires: expiryLabel(token.expiry),
      },
      ...all,
    ])

  return (
    <div className="mx-auto grid max-w-[900px] grid-cols-1 gap-8 p-4 sm:p-8">
      <PageHeader
        title="MCP tokens"
        description="Tokens that let external AI tools read or write this workspace."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Icon icon={Plus} /> Create token
          </Button>
        }
      />
      {message && (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}
      <section aria-label="Tokens" className="grid gap-3">
        {demo === 'loading' ? (
          <div role="status" aria-label="Loading tokens" className="grid gap-3">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : demo === 'error' ? (
          <Alert tone="danger" title="Could not load tokens">
            The token list is not available right now.
            <Button variant="outline" size="sm" className="mt-2 block" onClick={clear}>
              Try again
            </Button>
          </Alert>
        ) : rows.length === 0 ? (
          <EmptyState
            title="No tokens yet"
            description="Create a token to connect Claude Desktop, Cursor or another MCP client to this workspace."
            action={<Button onClick={() => setCreating(true)}>Create token</Button>}
          />
        ) : (
          rows.map((token) => (
            <ApiKeyRow
              key={token.id}
              label={token.name}
              value={token.preview}
              scope={scopeLabel(token.scope)}
              expiresLabel={`${token.lastUsed} · ${token.expires}`}
              onRevoke={() => setRevoking(token)}
            />
          ))
        )}
      </section>
      <section aria-label="Connect a client" className="grid gap-3">
        <h2 className="text-lg font-semibold">Connect a client</h2>
        <p className="text-sm text-muted-foreground">
          Add this server to your MCP client and paste a token as the bearer.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <code className="min-w-0 rounded-lg bg-rail px-3 py-2 text-sm break-all">{MCP_ENDPOINT}</code>
          <CopyButton value={MCP_ENDPOINT} label="Copy endpoint" />
        </div>
        <CodeBlock>{configSample}</CodeBlock>
      </section>

      {creating && <CreateTokenDialog open onOpenChange={setCreating} onCreate={create} />}
      <ConfirmDialog
        open={!!revoking}
        onOpenChange={(open) => !open && setRevoking(undefined)}
        title={`Revoke “${revoking?.name ?? ''}”?`}
        description="Tools using this token stop working right away. This cannot be undone."
        confirmLabel="Revoke token"
        destructive
        onConfirm={() => {
          if (!revoking) return
          setTokens((all) => all.filter((t) => t.id !== revoking.id))
          setMessage(`Token “${revoking.name}” was revoked.`)
        }}
      />
    </div>
  )
}
