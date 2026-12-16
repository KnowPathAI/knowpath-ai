import { useState } from 'react'
import { GraphCanvas } from '@/components/shared/graph-canvas'
import { wikiPages } from '@/mocks/kb'

const nodes = wikiPages.map((p) => ({ id: p.id, title: p.title, kind: p.kind }))
const edges = wikiPages.flatMap((p) => p.links.map((t) => ({ source: p.id, target: t })))

export function GraphPage() {
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <div className="h-full">
      <GraphCanvas nodes={nodes} edges={edges} selectedId={selected} onSelect={setSelected} />
    </div>
  )
}
