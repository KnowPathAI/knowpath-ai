import { useState } from 'react'
import { Cpu } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { KeyValue } from '@/components/ui/key-value'
import { ListRow } from '@/components/ui/list-row'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tile } from '@/components/ui/tile'
import { PageHeader } from '@/components/shared/page-header'
import { models } from '@/mocks/kb'

export function ModelsPage() {
  const [selected, setSelected] = useState(models[0].id)
  const m = models.find((x) => x.id === selected)!
  return (
    <div className="flex min-h-full flex-col gap-6 p-4 sm:p-8">
      <PageHeader
        title="Models"
        description="Choose which models are available in chat."
        actions={<Button variant="ink">Add custom model</Button>}
      />
      <Tabs defaultValue="models">
        <TabsList>
          <TabsTrigger value="models">Models</TabsTrigger>
          <TabsTrigger value="keys">API keys</TabsTrigger>
          <TabsTrigger value="global">Global settings</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <div className="space-y-0.5 overflow-y-auto">
          {models.map((x) => (
            <ListRow
              key={x.id}
              selected={x.id === selected}
              onClick={() => setSelected(x.id)}
              leading={<Tile icon={Cpu} kind={x.kind} />}
              title={x.name}
              description={`${x.provider} · ${x.context} context`}
              trailing={<Switch defaultChecked={x.enabled} aria-label={`Enable ${x.name}`} />}
            />
          ))}
        </div>
        <section className="grid min-w-0 content-start gap-4 rounded-2xl bg-surface p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <Tile icon={Cpu} kind={m.kind} size="lg" />
            <h2 className="text-lg font-semibold">{m.name}</h2>
            {m.def && <Badge tone="success">Default</Badge>}
          </div>
          <dl className="divide-y divide-border">
            <KeyValue label="Provider">{m.provider}</KeyValue>
            <KeyValue label="Context window">{m.context} tokens</KeyValue>
            <KeyValue label="Streaming">
              <Switch defaultChecked aria-label="Streaming" />
            </KeyValue>
          </dl>
          <Field label="Temperature" htmlFor="model-temperature" hint="Lower is more focused, higher is more creative.">
            <Input
              id="model-temperature"
              type="number"
              step="0.1"
              min="0"
              max="2"
              defaultValue="0.7"
              className="max-w-32"
            />
          </Field>
          <Field label="Reasoning effort" htmlFor="model-reasoning">
            <Select defaultValue="medium">
              <SelectTrigger id="model-reasoning" className="max-w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </section>
      </div>
    </div>
  )
}
