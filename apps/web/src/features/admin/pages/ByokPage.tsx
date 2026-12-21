import { useEffect, useRef, useState } from 'react'
import { KeyRound } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { PageHeader } from '@/components/shared/page-header'
import { UsageMeter } from '@/components/shared/usage-meter'
import { useDemoState } from '@/lib/demo-state'
import { byokProviders, freeQuota } from '@/mocks/qa-admin'

const TEST_MS = 800

// `rejected` stands in for the provider's answer: a key that contains "bad" is refused, so the failure can be tried by hand.
type Saved = { provider: string; preview: string; rejected: boolean }

// Mock of the learner's own-key screen (F37). In the product it belongs to the learner's Settings;
// it is mocked inside Admin so reviewers find every F37 screen in one place.
export function ByokPage() {
  const { state: demo, clear } = useDemoState()
  const [mode, setMode] = useState<'free' | 'own'>('free')
  const [provider, setProvider] = useState(byokProviders[0])
  const [key, setKey] = useState('')
  const [error, setError] = useState<string>()
  const [saved, setSaved] = useState<Saved>()
  const [check, setCheck] = useState<'idle' | 'testing' | 'ok' | 'failed'>('idle')
  const [removing, setRemoving] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const save = () => {
    if (key.trim().length < 8) return setError('Paste the full API key from your provider')
    setError(undefined)
    setSaved({ provider, preview: `${key.slice(0, 3)}••••••••${key.slice(-4)}`, rejected: /bad/i.test(key) })
    setKey('')
    setCheck('idle')
  }
  const test = () => {
    setCheck('testing')
    const rejected = saved?.rejected ?? false
    timer.current = setTimeout(() => setCheck(rejected ? 'failed' : 'ok'), TEST_MS)
  }

  return (
    <div className="mx-auto grid max-w-[720px] grid-cols-1 gap-6 p-4 sm:p-8">
      <PageHeader title="Your API key" description="Choose which key answers your questions." />
      <Alert tone="info" title="Preview of a learner screen">
        In the product this screen is in each learner&apos;s Settings. It is shown inside Admin in this mock so all key
        and quota screens can be reviewed in one place.
      </Alert>
      {demo === 'loading' ? (
        <div role="status" aria-label="Loading key settings" className="grid gap-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-48" />
        </div>
      ) : demo === 'error' ? (
        <Alert tone="danger" title="Could not load your key settings">
          Your settings are not available right now.
          <Button variant="outline" size="sm" className="mt-2 block" onClick={clear}>
            Try again
          </Button>
        </Alert>
      ) : (
        <>
          <section aria-label="Free quota" className="rounded-xl border border-border p-4">
            <UsageMeter label="Free quota this month" used={freeQuota.used} limit={freeQuota.limit} unit="tokens" />
          </section>

          <section aria-label="Key to use" className="grid gap-4">
            <h2 className="text-lg font-semibold">Key to use</h2>
            <RadioGroup value={mode} onValueChange={(v) => setMode(v as 'free' | 'own')} aria-label="Key to use">
              <label htmlFor="byok-free" className="flex items-start gap-3 rounded-xl border border-border p-4">
                <RadioItem id="byok-free" value="free" className="mt-0.5" />
                <span>
                  <span className="block font-medium">Use the free quota</span>
                  <span className="block text-sm text-muted-foreground">
                    Answers use the workspace&apos;s models until the monthly limit is reached.
                  </span>
                </span>
              </label>
              <label htmlFor="byok-own" className="flex items-start gap-3 rounded-xl border border-border p-4">
                <RadioItem id="byok-own" value="own" className="mt-0.5" />
                <span>
                  <span className="block font-medium">Use my own API key</span>
                  <span className="block text-sm text-muted-foreground">
                    You pay your provider directly and are not limited by the free quota.
                  </span>
                </span>
              </label>
            </RadioGroup>

            {mode === 'own' && (
              <div className="grid gap-4 rounded-xl border border-border p-4">
                {saved ? (
                  <div className="grid gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <KeyRound className="size-4 text-muted-foreground" aria-hidden />
                      <span className="font-medium">{saved.provider}</span>
                      <code className="text-sm">{saved.preview}</code>
                      <Badge tone="success">Stored encrypted</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      The key cannot be shown again. Remove it and add a new one to change it.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="outline" size="sm" disabled={check === 'testing'} onClick={test}>
                        {check === 'testing' ? 'Testing…' : 'Test key'}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setRemoving(true)}>
                        Remove key
                      </Button>
                      {check === 'ok' && <Badge tone="success">Key works</Badge>}
                      {check === 'failed' && <Badge tone="danger">Provider rejected the key</Badge>}
                    </div>
                  </div>
                ) : (
                  <form
                    className="grid gap-4"
                    onSubmit={(event) => {
                      event.preventDefault()
                      save()
                    }}
                  >
                    <Field label="Provider">
                      <Select value={provider} onValueChange={setProvider}>
                        <SelectTrigger aria-label="Provider">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {byokProviders.map((p) => (
                            <SelectItem key={p} value={p}>
                              {p}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="API key" error={error} hint="Stored encrypted. Only you can use it.">
                      <Input
                        type="password"
                        autoComplete="off"
                        value={key}
                        onChange={(event) => setKey(event.target.value)}
                      />
                    </Field>
                    <div>
                      <Button type="submit">Save key</Button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </section>
        </>
      )}
      <ConfirmDialog
        open={removing}
        onOpenChange={setRemoving}
        title="Remove your API key?"
        description="Answers go back to the free quota until you add a key again."
        confirmLabel="Remove key"
        destructive
        onConfirm={() => {
          setSaved(undefined)
          setCheck('idle')
        }}
      />
    </div>
  )
}
