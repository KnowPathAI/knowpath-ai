import { GraphCanvas } from '@/components/shared/graph-canvas'
import { Table, TD, TH, THead, TR } from '@/components/ui/table'
import { wikiPages } from '@/mocks/kb'
import { Block, DocPage } from './Block'

const nodes = wikiPages.map((p) => ({ id: p.id, title: p.title, kind: p.kind }))
const edges = wikiPages.flatMap((p) => p.links.map((t) => ({ source: p.id, target: t })))

const PROPS = [
  ['nodes', 'GraphNode[]', 'Each node: id, title, kind (entity, concept, source, query, overview)'],
  ['edges', 'GraphEdge[]', 'Each edge: source id, target id'],
  ['selectedId', 'string | null', 'Highlighted node; optional'],
  ['onSelect', '(id: string | null) => void', 'Called when a node is clicked; optional'],
  ['title', 'string', 'Heading with page and link counts in the top-left; optional'],
]

export function GraphDocPage() {
  return (
    <DocPage
      title="Graph"
      description="SVG graph with force layout, filters, legend, pan and zoom. Swap the engine if needed, keep the props below."
    >
      <Block title="GraphCanvas">
        <div className="h-[560px] overflow-hidden rounded-xl border border-border">
          <GraphCanvas nodes={nodes} edges={edges} title="Knowledge Graph" />
        </div>
        <p className="text-sm text-muted-foreground">
          File: components/shared/graph-canvas.tsx. Used by the Graph page, which adds the detail panel. Node colors
          come from the type-* tokens. Layout is lib/graph-layout.ts.
        </p>
      </Block>
      <Block title="Props contract">
        <Table>
          <THead>
            <TR>
              <TH>Prop</TH>
              <TH>Type</TH>
              <TH>Notes</TH>
            </TR>
          </THead>
          <tbody>
            {PROPS.map(([name, type, note]) => (
              <TR key={name}>
                <TD className="font-mono text-xs">{name}</TD>
                <TD className="font-mono text-xs">{type}</TD>
                <TD>{note}</TD>
              </TR>
            ))}
          </tbody>
        </Table>
      </Block>
    </DocPage>
  )
}
