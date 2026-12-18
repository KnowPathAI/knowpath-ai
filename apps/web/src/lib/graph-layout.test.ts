import { describe, expect, it } from 'vitest'
import { layoutGraph } from './graph-layout'

const nodes = ['a', 'b', 'c', 'd'].map((id) => ({ id }))
const edges = [
  { source: 'a', target: 'b' },
  { source: 'b', target: 'c' },
  { source: 'c', target: 'd' },
  { source: 'a', target: 'ghost' },
]

describe('layoutGraph', () => {
  it('places every node inside the box, ignoring edges to unknown nodes', () => {
    const pos = layoutGraph(nodes, edges, { width: 800, height: 500, padding: 40 })
    expect(pos.size).toBe(4)
    for (const { x, y } of pos.values()) {
      expect(x).toBeGreaterThanOrEqual(40)
      expect(x).toBeLessThanOrEqual(760)
      expect(y).toBeGreaterThanOrEqual(40)
      expect(y).toBeLessThanOrEqual(460)
    }
  })

  it('is deterministic', () => {
    expect([...layoutGraph(nodes, edges)]).toEqual([...layoutGraph(nodes, edges)])
  })

  it('handles empty and single-node graphs', () => {
    expect(layoutGraph([], []).size).toBe(0)
    expect(layoutGraph([{ id: 'x' }], []).get('x')).toEqual({ x: 500, y: 320 })
  })
})
