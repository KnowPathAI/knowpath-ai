import { BookOpen, Cpu, Network } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { KeyValue } from '@/components/ui/key-value'
import { ListRow } from '@/components/ui/list-row'
import { Switch } from '@/components/ui/switch'
import { Table, TD, TH, THead, TR } from '@/components/ui/table'
import { Tile } from '@/components/ui/tile'
import { CodeBlock } from '@/components/shared/code-block'
import { StatusBadge } from '@/components/shared/status-badge'
import { sources } from '@/mocks/kb'
import { Block, DocPage } from './Block'

export function DisplayPage() {
  return (
    <DocPage title="Data display" description="Showing information: badges, rows, cards, tables.">
      <Block title="Badge">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>Neutral</Badge>
          <Badge tone="info">Info</Badge>
          <Badge tone="success">Success</Badge>
          <Badge tone="warning">Warning</Badge>
          <Badge tone="danger">Danger</Badge>
        </div>
      </Block>
      <Block title="Avatar">
        <div className="flex items-center gap-4">
          <Avatar name="Tu Phuc Nguyen" size="sm" />
          <Avatar name="Tu Phuc Nguyen" />
          <Avatar name="Tu Phuc Nguyen" size="lg" />
        </div>
      </Block>
      <Block title="Tile, list row, card">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-0.5">
            <ListRow
              selected
              leading={<Tile icon={Cpu} kind="entity" />}
              title="Claude Sonnet 5.5"
              description="1M context"
              trailing={<Switch defaultChecked aria-label="Enable Claude Sonnet" />}
            />
            <ListRow
              leading={<Tile icon={BookOpen} kind="concept" />}
              title="Claude Haiku 5.5"
              description="1M context"
              trailing={<Switch aria-label="Enable Claude Haiku" />}
            />
            <ListRow
              leading={<Tile icon={Network} kind="query" />}
              title="Gemini 4"
              description="2M context"
              trailing={<Switch aria-label="Enable Gemini" />}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(['entity', 'concept', 'source', 'query'] as const).map((k) => (
              <Card key={k} className="flex items-center gap-3 p-3">
                <Tile icon={Cpu} kind={k} />
                <span className="text-sm font-medium capitalize">{k}</span>
              </Card>
            ))}
          </div>
        </div>
      </Block>
      <Block title="Key-value">
        <dl className="max-w-md divide-y divide-border">
          <KeyValue label="Type">PDF</KeyValue>
          <KeyValue label="Pages">42</KeyValue>
          <KeyValue label="Status">
            <StatusBadge status="ready" />
          </KeyValue>
        </dl>
      </Block>
      <Block title="Table">
        <Table>
          <THead>
            <TR>
              <TH>Name</TH>
              <TH>Type</TH>
              <TH>Pages</TH>
              <TH>Status</TH>
            </TR>
          </THead>
          <tbody>
            {sources.map((s) => (
              <TR key={s.id}>
                <TD className="font-medium">{s.name}</TD>
                <TD>{s.type}</TD>
                <TD>{s.pages || '—'}</TD>
                <TD>
                  <StatusBadge status={s.status} />
                </TD>
              </TR>
            ))}
          </tbody>
        </Table>
      </Block>
      <Block title="Code block">
        <CodeBlock>{`curl 'https://api.example.com/v1/items' \\\n  --header 'Authorization: Bearer <API_KEY>'`}</CodeBlock>
      </Block>
    </DocPage>
  )
}
