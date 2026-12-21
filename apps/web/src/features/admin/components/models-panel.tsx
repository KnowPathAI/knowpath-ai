import { useState, type Dispatch, type SetStateAction } from 'react'
import {
  Check,
  Clock,
  Eye,
  Globe,
  LayoutGrid,
  Lightbulb,
  Minus,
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
import { CopyButton } from '@/components/shared/copy-button'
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

function Stat({ label, value, caption }: { label: string; value: string; caption: string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-xl font-semibold tracking-tight">{value}</p>
      <p className="text-xs text-muted-foreground">{caption}</p>
    </div>
  )
}

export type ModelParameters = { temperature: string; maxTokens: string; topP: string }
const defaultParameters: ModelParameters = { temperature: '0.2', maxTokens: '4096', topP: '1' }

function ParametersForm({ stored, onSave }: { stored: ModelParameters; onSave: (value: ModelParameters) => void }) {
  const [temperature, setTemperature] = useState(stored.temperature)
  const [maxTokens, setMaxTokens] = useState(stored.maxTokens)
  const [topP, setTopP] = useState(stored.topP)
  const [saved, setSaved] = useState(false)
  const change = (set: (value: string) => void) => (event: React.ChangeEvent<HTMLInputElement>) => {
    set(event.target.value)
    setSaved(false)
  }
  return (
    <div>
      <form
        className="grid max-w-sm content-start gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          onSave({ temperature, maxTokens, topP })
          setSaved(true)
        }}
      >
        <Field label="Temperature" hint="Lower is more precise, higher is more varied.">
          <Input inputMode="decimal" value={temperature} onChange={change(setTemperature)} />
        </Field>
        <Field label="Max output tokens">
          <Input inputMode="numeric" value={maxTokens} onChange={change(setMaxTokens)} />
        </Field>
        <Field label="Top P">
          <Input inputMode="decimal" value={topP} onChange={change(setTopP)} />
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
    </div>
  )
}

function ModelDetail({
  model,
  provider,
  isDefault,
  onSetDefault,
  parameters,
  onSaveParameters,
}: {
  model: ModelEntry
  provider?: Provider
  isDefault: boolean
  onSetDefault: () => void
  parameters: ModelParameters
  onSaveParameters: (value: ModelParameters) => void
}) {
  const free = model.price.input === 0 && model.price.output === 0
  return (
    <section aria-label="Model details" className="min-w-0 rounded-2xl bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        {provider && <BrandLogo name={provider.name} {...provider.logo} />}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold">{model.name}</h2>
            {isDefault && (
              <Badge tone="success" icon={Check}>
                Default
              </Badge>
            )}
          </div>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <code className="font-mono">{model.id}</code>
            <CopyButton value={model.id} label="Copy model ID" />
          </p>
        </div>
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
        <TabsContent value="overview" className="grid gap-5 pt-4">
          <p className="text-sm text-muted-foreground">{model.description}</p>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Context window" value={model.context} caption="tokens" />
            <Stat label="Input" value={free ? 'Free' : money(model.price.input)} caption="per 1M tokens" />
            <Stat label="Output" value={free ? 'Free' : money(model.price.output)} caption="per 1M tokens" />
          </div>
          <section aria-label="Capabilities" className="grid gap-2">
            <h3 className="text-sm font-semibold">Capabilities</h3>
            <ul className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
              {(Object.keys(FEATURES) as ModelFeature[]).map((key) => {
                const on = model.features.includes(key)
                return (
                  <li
                    key={key}
                    className={cn('flex items-center gap-2', on ? 'text-foreground' : 'text-muted-foreground/60')}
                  >
                    <Icon icon={on ? Check : Minus} className={on ? 'text-success' : undefined} />
                    <span className={on ? undefined : 'line-through'}>{FEATURES[key].label}</span>
                    <span className="sr-only">{on ? 'supported' : 'not supported'}</span>
                  </li>
                )
              })}
            </ul>
          </section>
          {model.tools.length > 0 && (
            <section aria-label="Provider tools" className="grid gap-2">
              <h3 className="text-sm font-semibold">Provider tools</h3>
              <ul className="flex flex-wrap gap-2">
                {model.tools.map((tool) => (
                  <li
                    key={tool}
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5 text-sm"
                  >
                    <Icon icon={TOOL_ICONS[tool] ?? Terminal} />
                    {tool}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="border-t border-border pt-3 text-xs text-muted-foreground">
            {provider?.name ?? model.providerId} · Released {model.releaseDate} · Knowledge until {model.cutoff} · Cache
            write {money(model.price.cacheWrite)}, read {money(model.price.cacheRead)} per 1M
          </p>
        </TabsContent>
        <TabsContent value="parameters" className="pt-4">
          <ParametersForm stored={parameters} onSave={onSaveParameters} />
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
  parameters,
  setParameters,
}: {
  demo: DemoState
  onRetry: () => void
  providers: Provider[]
  models: ModelEntry[]
  setModels: Dispatch<SetStateAction<ModelEntry[]>>
  defaultId: string
  setDefaultId: (id: string) => void
  onEditProvider: (provider: Provider) => void
  parameters: Record<string, ModelParameters>
  setParameters: Dispatch<SetStateAction<Record<string, ModelParameters>>>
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
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[16rem_20rem_minmax(0,1fr)]">
      <nav aria-label="Providers" className="grid min-w-0 grid-cols-1 content-start gap-1">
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
          <ul className="grid grid-cols-1 gap-1">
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
                    title={m.id === defaultId ? 'Set another default model first' : undefined}
                    disabled={m.id === defaultId}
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
        parameters={parameters[selected.id] ?? defaultParameters}
        onSaveParameters={(value) => setParameters((all) => ({ ...all, [selected.id]: value }))}
      />
    </div>
  )
}
