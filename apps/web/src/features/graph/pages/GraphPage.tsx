import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Dang (SCRUM-309). Empty on purpose: rebuild the graph here, following the reference at /design/graph.
export function GraphPage() {
  return (
    <ScaffoldPage
      title="Knowledge Graph"
      description="Build the real graph here. The reference to follow is /design/graph (components/shared/graph-canvas.tsx)."
      screens={[
        { name: 'Graph view', note: 'node size and group color, click a node to open its page' },
        { name: 'Local view', note: 'show only the neighbors of the selected page' },
        { name: 'Filters and legend', note: 'filter by type; legend with counts' },
        { name: 'Detail panel', note: 'SidePanel with links out and mentioned-in lists' },
      ]}
      uses={['SidePanel', 'Badge', 'Checkbox', 'Button', 'EmptyState']}
      doc="docs/ui/wiki-graph.md"
    />
  )
}
