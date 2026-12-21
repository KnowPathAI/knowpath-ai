import { useState } from 'react'
import { ArrowLeft, Check, Minus, Plus } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TD, TH, THead, TR } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ApiKeyRow } from '@/components/shared/api-key-row'
import { BrandLogo } from '@/components/shared/brand-logo'
import { CodeBlock } from '@/components/shared/code-block'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { CopyButton } from '@/components/shared/copy-button'
import { EmptyState } from '@/components/shared/empty-state'
import { useDemoState } from '@/lib/demo-state'
import { MCP_ENDPOINT, mcpTools, type McpToken } from '@/mocks/qa-admin'
import { CreateTokenDialog, type NewToken } from '../components/create-token-dialog'
import { useMcp } from '../mcp-context'

const scopeLabel = (scope: McpToken['scope']) => (scope === 'read' ? 'Read only' : 'Read and write')
const expiryLabel = (expiry: string) => (expiry === 'never' ? 'Never expires' : `Expires in ${expiry} days`)

export function McpConnectorPage() {
  const { id } = useParams()
  const { state: demo, clear } = useDemoState()
  const { connectors, setConnectors } = useMcp()
  const [creating, setCreating] = useState(false)
  const [revoking, setRevoking] = useState<McpToken>()
  const [message, setMessage] = useState<string>()
  const connector = connectors.find((c) => c.id === id)

  if (!connector)
    return (
      <div className="mx-auto max-w-[900px] p-4 sm:p-8">
        <EmptyState
          title="Client not found"
          description="This MCP client does not exist."
          action={
            <Button asChild variant="outline">
              <Link to="/mcp">Back to MCP</Link>
            </Button>
          }
        />
      </div>
    )

  const tokens = demo === 'empty' ? [] : connector.tokens
  const update = (change: (tokens: McpToken[]) => McpToken[]) =>
    setConnectors((all) => all.map((c) => (c.id === connector.id ? { ...c, tokens: change(c.tokens) } : c)))

  const create = (token: NewToken) =>
    update((all) => [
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
    <div className="mx-auto grid max-w-[1000px] grid-cols-1 gap-6 p-4 sm:p-8">
      <Link
        to="/mcp"
        className="flex w-fit items-center gap-2 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <Icon icon={ArrowLeft} /> MCP
      </Link>
      <header className="flex flex-wrap items-center gap-4">
        <BrandLogo name={connector.name} {...connector.logo} size="lg" />
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl leading-tight font-bold tracking-tight">{connector.name}</h1>
          <p className="text-sm text-muted-foreground">{connector.subtitle}</p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Icon icon={Plus} /> Create token
        </Button>
      </header>
      {message && (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="grid gap-8 pt-6 lg:grid-cols-[1fr_16rem]">
          <div className="grid min-w-0 content-start gap-8">
            <p className="max-w-prose text-sm leading-relaxed">{connector.description}</p>
            <section aria-label="Tokens" className="grid gap-3">
              <h2 className="text-lg font-semibold">Tokens</h2>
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
              ) : tokens.length === 0 ? (
                <EmptyState
                  title="No tokens yet"
                  description={`Create a token to connect ${connector.name} to this workspace.`}
                  action={<Button onClick={() => setCreating(true)}>Create token</Button>}
                />
              ) : (
                tokens.map((token) => (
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
            <section aria-label="Connect" className="grid gap-3">
              <h2 className="text-lg font-semibold">Connect</h2>
              <div className="flex flex-wrap items-center gap-2">
                <code className="min-w-0 rounded-lg bg-rail px-3 py-2 text-sm break-all">{MCP_ENDPOINT}</code>
                <CopyButton value={MCP_ENDPOINT} label="Copy endpoint" />
              </div>
              <CodeBlock>{connector.config}</CodeBlock>
            </section>
          </div>
          <dl className="grid content-start gap-5 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Client</dt>
              <dd>{connector.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Tokens</dt>
              <dd>{connector.tokens.length}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Last used</dt>
              <dd>{connector.tokens[0]?.lastUsed ?? 'Never'}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Authorization</dt>
              <dd>Bearer token</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Changes</dt>
              <dd>Every edit is saved as a wiki revision</dd>
            </div>
          </dl>
        </TabsContent>
        <TabsContent value="permissions" className="pt-6">
          <Table aria-label="Tool permissions">
            <THead>
              <TR>
                <TH scope="col">Tool</TH>
                <TH scope="col">Read only</TH>
                <TH scope="col">Read and write</TH>
              </TR>
            </THead>
            <tbody>
              {mcpTools.map((tool) => (
                <TR key={tool.name}>
                  <TD>
                    <code className="font-mono text-xs font-semibold">{tool.name}</code>
                    <span className="block text-xs text-muted-foreground">{tool.description}</span>
                  </TD>
                  <TD>
                    {tool.write ? (
                      <Icon icon={Minus} className="text-muted-foreground" />
                    ) : (
                      <Badge tone="success" icon={Check}>
                        Allowed
                      </Badge>
                    )}
                  </TD>
                  <TD>
                    <Badge tone="success" icon={Check}>
                      Allowed
                    </Badge>
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
        </TabsContent>
      </Tabs>

      {creating && <CreateTokenDialog open onOpenChange={setCreating} onCreate={create} />}
      <ConfirmDialog
        open={!!revoking}
        onOpenChange={(open) => !open && setRevoking(undefined)}
        title={`Revoke “${revoking?.name ?? ''}”?`}
        description={`${connector.name} stops working with this token right away. This cannot be undone.`}
        confirmLabel="Revoke token"
        destructive
        onConfirm={() => {
          if (!revoking) return
          update((all) => all.filter((t) => t.id !== revoking.id))
          setMessage(`Token “${revoking.name}” was revoked.`)
        }}
      />
    </div>
  )
}
