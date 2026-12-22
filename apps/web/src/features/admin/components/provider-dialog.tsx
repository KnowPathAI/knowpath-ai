import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { Provider } from '@/mocks/qa-admin'

export function ProviderDialog({
  provider,
  onOpenChange,
  onSave,
}: {
  provider?: Provider
  onOpenChange: (open: boolean) => void
  onSave: (provider: Provider) => void
}) {
  const [name, setName] = useState(provider?.name ?? '')
  const [baseUrl, setBaseUrl] = useState(provider?.baseUrl ?? '')
  const [model, setModel] = useState(provider?.model ?? '')
  const [key, setKey] = useState('')
  const [error, setError] = useState<string>()

  const submit = () => {
    if (!name.trim() || !model.trim()) return setError('Name and default model are required')
    onSave({
      id: provider?.id ?? `custom-${Date.now()}`,
      name: name.trim(),
      kind: provider?.kind ?? 'Hosted',
      baseUrl: baseUrl.trim(),
      model: model.trim(),
      keyHint: key ? `${key.slice(0, 3)}••••••••${key.slice(-4)}` : (provider?.keyHint ?? 'No key needed'),
      enabled: provider?.enabled ?? false,
      logo: provider?.logo ?? { initials: name.trim().slice(0, 1).toUpperCase(), color: 'var(--type-other)' },
    })
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent
        title={provider ? `Edit ${provider.name}` : 'Add provider'}
        description="Learners never see these settings. Keys are stored encrypted."
      >
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <Field label="Name" error={error}>
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </Field>
          <Field label="Base URL">
            <Input value={baseUrl} onChange={(event) => setBaseUrl(event.target.value)} placeholder="https://" />
          </Field>
          <Field label="Default model">
            <Input value={model} onChange={(event) => setModel(event.target.value)} />
          </Field>
          <Field label="API key" hint={provider ? 'Leave empty to keep the current key.' : undefined}>
            <Input type="password" value={key} onChange={(event) => setKey(event.target.value)} autoComplete="off" />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save provider</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
