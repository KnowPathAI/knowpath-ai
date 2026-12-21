import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { ArrowDown, ArrowUp, Plus } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { EmptyState } from '@/components/shared/empty-state'
import type { DemoState } from '@/lib/demo-state'
import { BrandLogo } from '@/components/shared/brand-logo'
import type { Provider } from '@/mocks/qa-admin'
import { ProviderDialog } from './provider-dialog'

type Check = 'testing' | 'ok' | 'failed'
const TEST_DELAY_MS = 800

export function ProvidersPanel({
  demo,
  onRetry,
  items,
  setItems,
}: {
  demo: DemoState
  onRetry: () => void
  items: Provider[]
  setItems: Dispatch<SetStateAction<Provider[]>>
}) {
  const [checks, setChecks] = useState<Record<string, Check>>({})
  const [editing, setEditing] = useState<Provider | 'new'>()
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  const rows = demo === 'empty' ? [] : items
  const move = (index: number, by: -1 | 1) =>
    setItems((all) => {
      const next = [...all]
      const [item] = next.splice(index, 1)
      next.splice(index + by, 0, item)
      return next
    })
  const test = (provider: Provider) => {
    setChecks((all) => ({ ...all, [provider.id]: 'testing' }))
    timers.current.push(
      setTimeout(
        () => setChecks((all) => ({ ...all, [provider.id]: provider.id === 'ollama' ? 'failed' : 'ok' })),
        TEST_DELAY_MS,
      ),
    )
  }
  const firstEnabled = rows.findIndex((p) => p.enabled)

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-xl text-sm text-muted-foreground">
          The first enabled provider answers. If it fails, the next one takes over. Change the order with the arrows.
        </p>
        <Button onClick={() => setEditing('new')}>
          <Icon icon={Plus} /> Add provider
        </Button>
      </div>
      {demo === 'loading' ? (
        <div role="status" aria-label="Loading providers" className="grid gap-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : demo === 'error' ? (
        <Alert tone="danger" title="Could not load providers">
          The provider list is not available right now.
          <Button variant="outline" size="sm" className="mt-2 block" onClick={onRetry}>
            Try again
          </Button>
        </Alert>
      ) : rows.length === 0 ? (
        <EmptyState
          title="No providers configured"
          description="Without a provider, no question can be answered. Add one to get started."
          action={<Button onClick={() => setEditing('new')}>Add provider</Button>}
        />
      ) : (
        <ol aria-label="Providers in fallback order" className="grid gap-3">
          {rows.map((provider, index) => {
            const check = checks[provider.id]
            return (
              <li key={provider.id} className="grid gap-3 rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-full bg-rail text-xs font-medium">
                    {index + 1}
                  </span>
                  <BrandLogo name={provider.name} {...provider.logo} size="sm" />
                  <h3 className="font-semibold">{provider.name}</h3>
                  <Badge>{provider.kind}</Badge>
                  {index === firstEnabled && <Badge tone="info">Primary</Badge>}
                  <div className="ml-auto flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Move ${provider.name} up`}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                    >
                      <Icon icon={ArrowUp} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Move ${provider.name} down`}
                      disabled={index === rows.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <Icon icon={ArrowDown} />
                    </Button>
                    <Switch
                      aria-label={`Enable ${provider.name}`}
                      checked={provider.enabled}
                      onCheckedChange={(enabled) =>
                        setItems((all) => all.map((p) => (p.id === provider.id ? { ...p, enabled } : p)))
                      }
                    />
                  </div>
                </div>
                <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-muted-foreground">Default model</dt>
                    <dd className="break-all">{provider.model}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Endpoint</dt>
                    <dd className="break-all">{provider.baseUrl}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Key</dt>
                    <dd>{provider.keyHint}</dd>
                  </div>
                </dl>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" size="sm" disabled={check === 'testing'} onClick={() => test(provider)}>
                    {check === 'testing' ? 'Testing…' : 'Test connection'}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setEditing(provider)}>
                    Edit
                  </Button>
                  {check === 'ok' && <Badge tone="success">Connected</Badge>}
                  {check === 'failed' && <Badge tone="danger">Connection failed</Badge>}
                </div>
              </li>
            )
          })}
        </ol>
      )}
      {editing && (
        <ProviderDialog
          provider={editing === 'new' ? undefined : editing}
          onOpenChange={(open) => !open && setEditing(undefined)}
          onSave={(saved) => {
            setItems((all) =>
              all.some((p) => p.id === saved.id) ? all.map((p) => (p.id === saved.id ? saved : p)) : [...all, saved],
            )
            setEditing(undefined)
          }}
        />
      )}
    </div>
  )
}
