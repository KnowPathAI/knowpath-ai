export type LayoutNode = { id: string }
export type LayoutEdge = { source: string; target: string }
export type Positions = Map<string, { x: number; y: number }>

// Deterministic force-directed layout (Fruchterman-Reingold), fitted into width x height.
export function layoutGraph(
  nodes: LayoutNode[],
  edges: LayoutEdge[],
  { width = 1000, height = 640, padding = 60, iterations = 300 } = {},
): Positions {
  const n = nodes.length
  const out: Positions = new Map()
  if (n === 0) return out
  if (n === 1) return out.set(nodes[0].id, { x: width / 2, y: height / 2 })

  const index = new Map(nodes.map((nd, i) => [nd.id, i]))
  const pairs = edges
    .map((e) => [index.get(e.source), index.get(e.target)] as const)
    .filter((p): p is readonly [number, number] => p[0] !== undefined && p[1] !== undefined && p[0] !== p[1])

  // Golden-angle spiral start keeps the result stable between renders.
  const pos = nodes.map((_, i) => {
    const a = i * 2.399963
    const r = 30 * Math.sqrt(i + 1)
    return { x: Math.cos(a) * r, y: Math.sin(a) * r }
  })

  const k = Math.sqrt((width * height) / n) * 0.7
  for (let it = 0; it < iterations; it++) {
    const t = (Math.min(width, height) / 8) * (1 - it / iterations)
    const disp = pos.map(() => ({ x: 0, y: 0 }))
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = pos[i].x - pos[j].x
        const dy = pos[i].y - pos[j].y
        const d = Math.max(Math.hypot(dx, dy), 0.01)
        const f = (k * k) / d
        disp[i].x += (dx / d) * f
        disp[i].y += (dy / d) * f
        disp[j].x -= (dx / d) * f
        disp[j].y -= (dy / d) * f
      }
    }
    for (const [a, b] of pairs) {
      const dx = pos[a].x - pos[b].x
      const dy = pos[a].y - pos[b].y
      const d = Math.max(Math.hypot(dx, dy), 0.01)
      const f = (d * d) / k
      disp[a].x -= (dx / d) * f
      disp[a].y -= (dy / d) * f
      disp[b].x += (dx / d) * f
      disp[b].y += (dy / d) * f
    }
    for (let i = 0; i < n; i++) {
      disp[i].x -= pos[i].x * 0.05
      disp[i].y -= pos[i].y * 0.05
      const d = Math.max(Math.hypot(disp[i].x, disp[i].y), 0.01)
      const step = Math.min(d, t)
      pos[i].x += (disp[i].x / d) * step
      pos[i].y += (disp[i].y / d) * step
    }
  }

  const xs = pos.map((p) => p.x)
  const ys = pos.map((p) => p.y)
  const minX = Math.min(...xs)
  const minY = Math.min(...ys)
  const spanX = Math.max(Math.max(...xs) - minX, 1)
  const spanY = Math.max(Math.max(...ys) - minY, 1)
  nodes.forEach((nd, i) => {
    out.set(nd.id, {
      x: padding + ((pos[i].x - minX) / spanX) * (width - 2 * padding),
      y: padding + ((pos[i].y - minY) / spanY) * (height - 2 * padding),
    })
  })
  return out
}
