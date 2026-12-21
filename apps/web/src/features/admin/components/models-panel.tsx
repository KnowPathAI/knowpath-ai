import { useState, type Dispatch, type SetStateAction } from 'react'
import {
  Check,
  Clock,
  Eye,
  Globe,
  LayoutGrid,
  Lightbulb,
  Play,
  Puzzle,
  Settings,
  Terminal,
  UserRound,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { cn } from 'cn'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Icon } from '@/components/ui/icon'
import { Input, SearchInput } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BrandLogo } from '@/components/shared/brand-logo'
import { EmptyState } from '@/components/shared/empty-state'
import type { DemoState } from '@/lib/demo-state'
import type { ModelEntry, ModelFeature, Provider } from '@/mocks/qa-admin'

const FEATURES: Record<ModelFeature, { label: string; icon: LucideIcon }> = {
  plugins: { label: 'Plugins', icon: Puzzle },
  vision: { label: 'Vision', icon: Eye },
  caching: { label: 'Prompt caching', icon: Zap },
  system: { label: 'System role', icon: UserRound },
  streaming: { label: 'Streaming', icon: Play },
  thinking: { label: 'Thinking mode', icon: Lightbulb },
  background: { label: 'Background mode', icon: Clock },
}
const TOOL_ICONS: Record<string, LucideIcon> = { 'Web Browser': Globe, 'Code Sandbox': Terminal }

const money = (value: number) => `$${value}`

function Chip({ icon, label, tone }: { icon: LucideIcon; label: string; tone: 'info' | 'success' }) {
  return (
    <span className="flex items-center gap-2 text-sm">
      <span
        className={cn(
          'flex size-7 items-center justify-center rounded-lg',
          tone === 'info' ? 'bg-primary-soft text-primary' : 'bg-success-soft text-success',
        )}
      >
        <Icon icon={icon} />
      </span>
      {label}
    </span>
  )
}

function ModelDetail({
  model,
  provider,
  isDefault,
  onSetDefault,
}: {
  model: ModelEntry
  provider?: Provider
  isDefault: boolean
  onSetDefault: () => void
}) {
  const [saved, setSaved] = useState(false)
  const rows: Array<[string, React.ReactNode]> = [
    ['Model ID', model.id],
    ['Provider', provider?.name ?? model.providerId],
    ['Context length', model.context],
    ['Release date', model.releaseDate],
    ['Knowledge cutoff', model.cutoff],
    [
      'Pricing / 1M tokens',
      <span key="p" className="flex flex-wrap gap-x-4 gap-y-1">
        <span>Input {money(model.price.input)}</span>
        <span>Output {money(model.price.output)}</span>
        <span>Cache write {money(model.price.cacheWrite)}</span>
        <span>Cache read {money(model.price.cacheRead)}</span>
      </span>,
    ],
  ]
  return (
    <section aria-label="Model details" className="min-w-0 rounded-2xl bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        {provider && <BrandLogo name={provider.name} {...provider.logo} />}
        <h2 className="text-xl font-semibold">{model.name}</h2>
        {isDefault && (
          <Badge tone="success" icon={Check}>
            Default
          </Badge>
        )}
        {!isDefault && model.enabled && (
          <Button variant="outline" size="sm" className="ml-auto" onClick={onSetDefault}>
            Set as default
          </Button>
        )}
      </div>
      <Tabs defaultValue="overview" className="mt-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="parameters">Parameters</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="grid gap-5 pt-5">
          <p className="text-sm text-muted-foreground">{model.description}</p>
          <dl className="grid gap-4 text-sm sm:grid-cols-[10rem_1fr]">
            {rows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium break-words">{value}</dd>
              </div>
            ))}
            <dt className="text-muted-foreground">Features</dt>
            <dd className="flex flex-wrap gap-x-6 gap-y-3">
              {model.features.length === 0 && <span className="text-muted-foreground">None</span>}
              {model.features.map((key) => (
                <Chip key={key} icon={FEATURES[key].icon} label={FEATURES[key].label} tone="info" />
              ))}
            </dd>
            {model.tools.length > 0 && (
              <>
                <dt className="text-muted-foreground">Provider tools</dt>
                <dd className="flex flex-wrap gap-x-6 gap-y-3">
                  {model.tools.map((tool) => (
                    <Chip key={tool} icon={TOOL_ICONS[tool] ?? Terminal} label={tool} tone="success" />
                  ))}
                </dd>
              </>
            )}
          </dl>
        </TabsContent>
        <TabsContent value="parameters" className="pt-5">
          <form
            className="grid max-w-sm gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              setSaved(true)
            }}
          >
            <Field label="Temperature" hint="Lower is more precise, higher is more varied.">
              <Input inputMode="decimal" defaultValue="0.2" onChange={() => setSaved(false)} />
            </Field>
            <Field label="Max output tokens">
              <Input inputMode="numeric" defaultValue="4096" onChange={() => setSaved(false)} />
            </Field>
            <Field label="Top P">
              <Input inputMode="decimal" defaultValue="1" onChange={() => setSaved(false)} />
            </Field>
            <div className="flex items-center gap-3">
              <Button type="submit">Save parameters</Button>
              {saved && (
                <span role="status" className="text-sm text-success">
                  Saved
                </span>
              )}
            </div>
          </form>
        </TabsContent>
      </Tabs>
    </section>
  )
}

export function ModelsPanel({
  demo,
  onRetry,
  providers,
  models,
  setModels,
  defaultId,
  setDefaultId,
  onEditProvider,
}: {
  demo: DemoState
  onRetry: () => void
  providers: Provider[]
  models: ModelEntry[]
  setModels: Dispatch<SetStateAction<ModelEntry[]>>
  defaultId: string
  setDefaultId: (id: string) => void
  onEditProvider: (provider: Provider) => void
}) {
  const [providerId, setProviderId] = useState('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(defaultId)

  if (demo === 'loading')
    return (
      <div role="status" aria-label="Loading models" className="grid gap-4 lg:grid-cols-[16rem_20rem_1fr]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    )
  if (demo === 'error')
    return (
      <Alert tone="danger" title="Could not load models">
        The model catalogue is not available right now.
        <Button variant="outline" size="sm" className="mt-2 block" onClick={onRetry}>
          Try again
        </Button>
      </Alert>
    )
  if (demo === 'empty' || models.length === 0)
    return (
      <EmptyState title="No models yet" description="Add a provider or a custom model so questions can be answered." />
    )

  const q = query.trim().toLowerCase()
  const shown = models.filter(
    (m) => (providerId === 'all' || m.providerId === providerId) && m.name.toLowerCase().includes(q),
  )
  const selected = models.find((m) => m.id === selectedId) ?? models[0]
  const enabledCount = (id?: string) => models.filter((m) => m.enabled && (!id || m.providerId === id)).length
  const totalCount = (id?: string) => models.filter((m) => !id || m.providerId === id).length

  const toggle = (id: string, enabled: boolean) =>
    setModels((all) => all.map((m) => (m.id === id ? { ...m, enabled } : m)))

  return (
    <div className="grid gap-4 lg:grid-cols-[16rem_20rem_minmax(0,1fr)]">
      <nav aria-label="Providers" className="grid content-start gap-1">
        <button
          type="button"
          aria-pressed={providerId === 'all'}
          onClick={() => setProviderId('all')}
          className={cn(
            'flex items-center gap-3 rounded-xl p-3 text-left outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40',
            providerId === 'all' && 'bg-selected',
          )}
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-rail">
            <Icon icon={LayoutGrid} />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold">All models</span>
            <span className="block text-xs text-muted-foreground">
              {enabledCount()} / {totalCount()} enabled
            </span>
          </span>
        </button>
        {providers.map((provider) => (
          <div
            key={provider.id}
            className={cn(
              'flex items-center rounded-xl pr-2 hover:bg-rail',
              providerId === provider.id && 'bg-selected',
            )}
          >
            <button
              type="button"
              aria-pressed={providerId === provider.id}
              onClick={() => setProviderId(provider.id)}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <BrandLogo name={provider.name} {...provider.logo} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{provider.name}</span>
                <span className="block text-xs text-muted-foreground">
                  {enabledCount(provider.id)} / {totalCount(provider.id)} enabled
                </span>
              </span>
            </button>
            <span
              aria-hidden
              className={cn(
                'size-2 rounded-full',
                enabledCount(provider.id) > 0 ? 'bg-type-source' : 'bg-switch-off/40',
              )}
            />
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Settings for ${provider.name}`}
              onClick={() => onEditProvider(provider)}
            >
              <Icon icon={Settings} />
            </Button>
          </div>
        ))}
      </nav>

      <section aria-label="Models" className="grid min-w-0 content-start gap-3">
        <SearchInput
          aria-label="Search models"
          placeholder="Search…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          Showing {shown.length} of {models.length} models
        </p>
        {shown.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No model matches your search.</p>
        ) : (
          <ul className="grid gap-1">
            {shown.map((m) => {
              const provider = providers.find((p) => p.id === m.providerId)
              return (
                <li
                  key={m.id}
                  className={cn(
                    'flex items-center gap-2 rounded-xl pr-3 hover:bg-rail',
                    m.id === selected.id && 'bg-selected',
                  )}
                >
                  <button
                    type="button"
                    aria-label={m.name}
                    aria-current={m.id === selected.id ? 'true' : undefined}
                    onClick={() => setSelectedId(m.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    {provider && <BrandLogo name={provider.name} {...provider.logo} />}
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-sm font-semibold">
                        <span className="truncate">{m.name}</span>
                        {m.id === defaultId && <Icon icon={Check} className="text-success" />}
                        {m.isNew && <span className="text-xs font-bold text-success">NEW</span>}
                      </span>
                      <span className="block text-xs text-muted-foreground">{m.context}</span>
                    </span>
                  </button>
                  <Switch
                    aria-label={`Enable ${m.name}`}
                    checked={m.enabled}
                    onCheckedChange={(value) => toggle(m.id, value)}
                  />
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <ModelDetail
        key={selected.id}
        model={selected}
        provider={providers.find((p) => p.id === selected.providerId)}
        isDefault={selected.id === defaultId}
        onSetDefault={() => setDefaultId(selected.id)}
      />
    </div>
  )
}
