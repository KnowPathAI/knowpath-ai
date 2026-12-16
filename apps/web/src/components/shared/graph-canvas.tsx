import type { PageKind } from '@/types/kb'
import { EmptyState } from './empty-state'

export type GraphNode = { id: string; title: string; kind: PageKind }
export type GraphEdge = { source: string; target: string }

export type GraphCanvasProps = {
  nodes: GraphNode[]
  edges: GraphEdge[]
  selectedId?: string | null
  onSelect?: (id: string | null) => void
}

// Placeholder. The graph owner replaces the body (sigma / force-graph / etc.) and keeps these props.
export function GraphCanvas(_props: GraphCanvasProps) {
  return (
    <div className="flex size-full items-center justify-center bg-surface">
      <EmptyState title="Graph goes here" description="Implement GraphCanvas in components/shared/graph-canvas.tsx." />
    </div>
  )
}
