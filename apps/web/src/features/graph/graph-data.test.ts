import { expect, it } from 'vitest'
import { graphNeighborhood } from './graph-data'

it('includes incoming and outgoing neighbors but excludes distant nodes and dangling edges', () => {
  const nodes = ['a', 'b', 'c', 'd'].map((id) => ({ id, title: id, kind: 'concept' as const }))
  const edges = [
    { source: 'a', target: 'b' },
    { source: 'c', target: 'a' },
    { source: 'b', target: 'd' },
  ]
  const local = graphNeighborhood(nodes, edges, 'a', true)
  expect(local.nodes.map((node) => node.id)).toEqual(['a', 'b', 'c'])
  expect(local.edges).toHaveLength(2)
  expect(graphNeighborhood(nodes, edges, 'a', false).nodes).toHaveLength(4)
})
