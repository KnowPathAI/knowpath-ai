import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { GraphCanvas } from '@/components/shared/graph-canvas'
import { SidePanel } from '@/components/shared/side-panel'
import { KIND_LABEL } from '@/lib/kinds'
import { wikiPages } from '@/mocks/kb'

const nodes = wikiPages.map((p) => ({ id: p.id, title: p.title, kind: p.kind }))
const edges = Array.from(
  new Map(
    wikiPages
      .flatMap((p) => p.links.map((t) => ({ source: p.id, target: t })))
      .map((e) => [[e.source, e.target].sort().join('|'), e]),
  ).values(),
)
const byId = new Map(wikiPages.map((p) => [p.id, p]))

function PageLinks({ title, ids, onPick }: { title: string; ids: string[]; onPick: (id: string) => void }) {
  if (ids.length === 0) return null
  return (
    <section className="mt-5">
      <h3 className="mb-1 text-xs font-medium text-muted-foreground">{title}</h3>
      <ul>
        {ids.map((id) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onPick(id)}
              className="w-full rounded-lg px-2 py-2 text-left text-sm outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {byId.get(id)?.title}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function GraphPage() {
  const [selected, setSelected] = useState<string | null>(null)
  const page = selected ? byId.get(selected) : undefined
  const outgoing = page?.links.filter((id) => byId.has(id)) ?? []
  const incoming = page ? wikiPages.filter((p) => p.links.includes(page.id)).map((p) => p.id) : []
  return (
    <div className="flex h-full">
      <div className="min-w-0 flex-1">
        <GraphCanvas nodes={nodes} edges={edges} selectedId={selected} onSelect={setSelected} title="Knowledge Graph" />
      </div>
      {page && (
        <SidePanel title={page.title} onClose={() => setSelected(null)}>
          <Badge tone="info">{KIND_LABEL[page.kind]}</Badge>
          <p className="mt-4 text-sm text-muted-foreground">
            {outgoing.length} links out, {incoming.length} links in.
          </p>
          <PageLinks title="Links to" ids={outgoing} onPick={setSelected} />
          <PageLinks title="Mentioned in" ids={incoming} onPick={setSelected} />
        </SidePanel>
      )}
    </div>
  )
}
