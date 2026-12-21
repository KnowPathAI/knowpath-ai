import { useEffect, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { ModelEntry, ModelFeature, Provider } from '@/mocks/qa-admin'

const TEST_DELAY_MS = 800

const API_TYPES = ['OpenAI Chat Completions API', 'Anthropic Messages API', 'Google Generative Language API']
const AUTH_TYPES = ['No authentication', 'API key', 'Bearer token']
const CAPABILITIES: Array<[ModelFeature, string]> = [
  ['vision', 'Vision (image input)'],
  ['streaming', 'Streaming'],
  ['system', 'System role'],
  ['thinking', 'Thinking mode'],
  ['caching', 'Prompt caching'],
  ['plugins', 'Plugins and tool calls'],
]
// Stand-ins for what an import from OpenRouter would return.
const OPENROUTER_MODELS = [
  { name: 'Kimi K2.5', id: 'moonshotai/kimi-2.5', context: '128000', input: '0.6', output: '2.5' },
  { name: 'DeepSeek V4', id: 'deepseek/deepseek-v4', context: '128000', input: '0.3', output: '1.1' },
  { name: 'Llama 3.3 70B (free)', id: 'meta-llama/llama-3.3-70b:free', context: '128000', input: '0', output: '0' },
]

type Form = {
  name: string
  modelId: string
  context: string
  providerId: string
  apiType: string
  endpoint: string
  authType: string
  secret: string
  input: string
  output: string
  cacheWrite: string
  cacheRead: string
  features: ModelFeature[]
  temperature: string
  maxTokens: string
}

const compactContext = (value: string) => {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return value
  return n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : `${Math.round(n / 1000)}K`
}

export function CustomModelDialog({
  providers,
  onOpenChange,
  onAdd,
}: {
  providers: Provider[]
  onOpenChange: (open: boolean) => void
  onAdd: (model: ModelEntry) => void
}) {
  const [mode, setMode] = useState('manual')
  const [section, setSection] = useState('auth')
  const [form, setForm] = useState<Form>({
    name: '',
    modelId: '',
    context: '128000',
    providerId: providers[0]?.id ?? '',
    apiType: API_TYPES[0],
    endpoint: '',
    authType: AUTH_TYPES[0],
    secret: '',
    input: '0',
    output: '0',
    cacheWrite: '0',
    cacheRead: '0',
    features: ['system', 'streaming'],
    temperature: '0.2',
    maxTokens: '4096',
  })
  const [errors, setErrors] = useState<Partial<Record<'name' | 'modelId' | 'context' | 'endpoint' | 'secret', string>>>(
    {},
  )
  const [json, setJson] = useState('{\n  "name": "Kimi 2.5",\n  "id": "kimi-2.5",\n  "context": 128000\n}')
  const [jsonError, setJsonError] = useState<string>()
  const [testing, setTesting] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }))

  const importJson = () => {
    try {
      const data = JSON.parse(json) as Record<string, unknown>
      if (typeof data.name !== 'string' || typeof data.id !== 'string') throw new Error('missing')
      setForm((f) => ({
        ...f,
        name: data.name as string,
        modelId: data.id as string,
        context: String(data.context ?? f.context),
      }))
      setJsonError(undefined)
      setMode('manual')
    } catch {
      setJsonError('Paste a JSON object with at least "name" and "id".')
    }
  }

  const submit = () => {
    const next: typeof errors = {}
    if (!form.name.trim()) next.name = 'Name is required'
    if (!form.modelId.trim()) next.modelId = 'Model ID is required'
    if (!/^\d+$/.test(form.context.trim())) next.context = 'Enter the context length as a number of tokens'
    if (!form.endpoint.trim()) next.endpoint = 'Endpoint URL is required'
    if (form.authType !== AUTH_TYPES[0] && !form.secret.trim()) next.secret = 'Enter the key or token'
    setErrors(next)
    if (Object.keys(next).length > 0) {
      if (next.endpoint || next.secret) setSection('auth')
      return
    }
    setTesting(true)
    timer.current = setTimeout(() => {
      const price = (v: string) => Number(v) || 0
      onAdd({
        id: form.modelId.trim(),
        name: form.name.trim(),
        providerId: form.providerId,
        context: compactContext(form.context.trim()),
        description: 'Custom model added by an admin.',
        releaseDate: '—',
        cutoff: '—',
        price: {
          input: price(form.input),
          output: price(form.output),
          cacheWrite: price(form.cacheWrite),
          cacheRead: price(form.cacheRead),
        },
        features: form.features,
        tools: [],
        enabled: false,
      })
    }, TEST_DELAY_MS)
  }

  return (
    <Dialog open onOpenChange={(open) => !testing && onOpenChange(open)}>
      <DialogContent title="Add Custom Model" className="max-w-2xl" closeDisabled={testing}>
        <Tabs value={mode} onValueChange={setMode}>
          <TabsList aria-label="How to add the model">
            <TabsTrigger value="manual">Create Manually</TabsTrigger>
            <TabsTrigger value="json">Import JSON</TabsTrigger>
            <TabsTrigger value="openrouter">Import OpenRouter</TabsTrigger>
          </TabsList>

          <TabsContent value="json" className="grid gap-3 pt-4">
            <Field label="Model JSON" error={jsonError}>
              <textarea
                rows={8}
                aria-label="Model JSON"
                value={json}
                onChange={(event) => setJson(event.target.value)}
                className="w-full rounded-xl border border-border bg-background p-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              />
            </Field>
            <div className="flex justify-end">
              <Button onClick={importJson}>Import</Button>
            </div>
          </TabsContent>

          <TabsContent value="openrouter" className="grid gap-2 pt-4">
            <p className="text-sm text-muted-foreground">Pick a model to fill in the form.</p>
            {OPENROUTER_MODELS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setForm((f) => ({
                    ...f,
                    name: m.name,
                    modelId: m.id,
                    context: m.context,
                    input: m.input,
                    output: m.output,
                    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
                  }))
                  setMode('manual')
                }}
                className="rounded-xl border border-border p-3 text-left outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <span className="block text-sm font-semibold">{m.name}</span>
                <span className="block text-xs text-muted-foreground">{m.id}</span>
              </button>
            ))}
          </TabsContent>

          <TabsContent value="manual" className="pt-4">
            <form
              className="grid gap-4"
              onSubmit={(event) => {
                event.preventDefault()
                submit()
              }}
            >
              <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                <Field label="Name" error={errors.name}>
                  <Input
                    value={form.name}
                    onChange={(event) => set('name', event.target.value)}
                    placeholder="e.g., Kimi 2.5"
                  />
                </Field>
                <div className="flex items-end gap-2">
                  <span className="flex size-10 items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
                    Icon
                  </span>
                  <Button type="button" variant="ghost" onClick={() => undefined} aria-label="Upload image">
                    <Icon icon={Upload} /> Upload image
                  </Button>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Model ID" error={errors.modelId}>
                  <Input
                    value={form.modelId}
                    onChange={(event) => set('modelId', event.target.value)}
                    placeholder="e.g., kimi-2.5"
                  />
                </Field>
                <Field label="Context Length" error={errors.context}>
                  <Input
                    inputMode="numeric"
                    value={form.context}
                    onChange={(event) => set('context', event.target.value)}
                  />
                </Field>
              </div>

              <Tabs value={section} onValueChange={setSection}>
                <TabsList aria-label="Model settings">
                  <TabsTrigger value="auth">Authentication</TabsTrigger>
                  <TabsTrigger value="pricing">Pricing</TabsTrigger>
                  <TabsTrigger value="capabilities">Capabilities</TabsTrigger>
                  <TabsTrigger value="request">Request Options</TabsTrigger>
                </TabsList>

                <TabsContent value="auth" className="grid gap-4 pt-4">
                  <Field label="Provider">
                    <Select value={form.providerId} onValueChange={(v) => set('providerId', v)}>
                      <SelectTrigger aria-label="Provider">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {providers.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="API Type">
                    <Select value={form.apiType} onValueChange={(v) => set('apiType', v)}>
                      <SelectTrigger aria-label="API Type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {API_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field
                    label="Endpoint URL"

                    error={errors.endpoint}
                    hint="Endpoint must be compatible with the API type above."
                  >
                    <Input
                      value={form.endpoint}
                      onChange={(event) => set('endpoint', event.target.value)}
                      placeholder="e.g., http://localhost:8080/v1/completions"
                    />
                  </Field>
                  <Field label="Authentication Type">
                    <Select value={form.authType} onValueChange={(v) => set('authType', v)}>
                      <SelectTrigger aria-label="Authentication Type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {AUTH_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  {form.authType !== AUTH_TYPES[0] && (
                    <Field label={form.authType === 'API key' ? 'API key' : 'Token'} error={errors.secret}>
                      <Input
                        type="password"
                        autoComplete="off"
                        value={form.secret}
                        onChange={(event) => set('secret', event.target.value)}
                      />
                    </Field>
                  )}
                </TabsContent>

                <TabsContent value="pricing" className="grid gap-4 pt-4 sm:grid-cols-2">
                  {(
                    [
                      ['input', 'Input / 1M tokens ($)'],
                      ['output', 'Output / 1M tokens ($)'],
                      ['cacheWrite', 'Cache write / 1M tokens ($)'],
                      ['cacheRead', 'Cache read / 1M tokens ($)'],
                    ] as const
                  ).map(([key, label]) => (
                    <Field key={key} label={label}>
                      <Input inputMode="decimal" value={form[key]} onChange={(event) => set(key, event.target.value)} />
                    </Field>
                  ))}
                </TabsContent>

                <TabsContent value="capabilities" className="grid gap-3 pt-4">
                  {CAPABILITIES.map(([key, label]) => (
                    <label key={key} className="flex items-center gap-3 text-sm">
                      <Checkbox
                        aria-label={label}
                        checked={form.features.includes(key)}
                        onCheckedChange={(checked) =>
                          set('features', checked ? [...form.features, key] : form.features.filter((f) => f !== key))
                        }
                      />
                      {label}
                    </label>
                  ))}
                </TabsContent>

                <TabsContent value="request" className="grid gap-4 pt-4 sm:grid-cols-2">
                  <Field label="Temperature">
                    <Input
                      inputMode="decimal"
                      value={form.temperature}
                      onChange={(event) => set('temperature', event.target.value)}
                    />
                  </Field>
                  <Field label="Max output tokens">
                    <Input
                      inputMode="numeric"
                      value={form.maxTokens}
                      onChange={(event) => set('maxTokens', event.target.value)}
                    />
                  </Field>
                </TabsContent>
              </Tabs>

              <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
                <Button type="button" variant="ghost" disabled={testing} onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={testing}>
                  {testing ? 'Testing…' : 'Test & Save'}
                </Button>
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
