import type { GraphEdge, GraphNode } from '@/components/shared/graph-canvas'

export function graphNeighborhood(nodes: GraphNode[], edges: GraphEdge[], center: string, local: boolean) {
  const ids = new Set([center])
  if (local)
    edges.forEach((edge) => {
      if (edge.source === center) ids.add(edge.target)
      if (edge.target === center) ids.add(edge.source)
    })
  const visibleNodes = local ? nodes.filter((node) => ids.has(node.id)) : nodes
  const visibleIds = new Set(visibleNodes.map((node) => node.id))
  return {
    nodes: visibleNodes,
    edges: edges.filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target)),
  }
}
