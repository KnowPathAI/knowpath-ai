import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { ModelEntry, Provider } from '@/mocks/qa-admin'

export function CustomModelDialog({
  providers,
  onOpenChange,
  onAdd,
}: {
  providers: Provider[]
  onOpenChange: (open: boolean) => void
  onAdd: (model: ModelEntry) => void
}) {
  const [name, setName] = useState('')
  const [modelId, setModelId] = useState('')
  const [providerId, setProviderId] = useState(providers[0]?.id ?? '')
  const [context, setContext] = useState('128K')
  const [error, setError] = useState<string>()

  const submit = () => {
    if (!name.trim() || !modelId.trim()) return setError('Name and model ID are required')
    onAdd({
      id: modelId.trim(),
      name: name.trim(),
      providerId,
      context: context.trim() || '128K',
      description: 'Custom model added by an admin.',
      releaseDate: '—',
      cutoff: '—',
      price: { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 },
      features: ['system', 'streaming'],
      tools: [],
      enabled: false,
    })
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent title="Add custom model" description="Use this for a model the provider has not listed yet.">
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
          <Field label="Model ID">
            <Input
              value={modelId}
              onChange={(event) => setModelId(event.target.value)}
              placeholder="for example: my-model-v2"
            />
          </Field>
          <Field label="Provider">
            <Select value={providerId} onValueChange={setProviderId}>
              <SelectTrigger>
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
          <Field label="Context length">
            <Input value={context} onChange={(event) => setContext(event.target.value)} />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Add model</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
