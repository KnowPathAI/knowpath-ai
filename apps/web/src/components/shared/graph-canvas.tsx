import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { KIND_LABEL, KIND_ORDER } from '@/lib/kinds'
import { layoutGraph } from '@/lib/graph-layout'
import type { PageKind } from '@/types/kb'

export type GraphNode = { id: string; title: string; kind: PageKind }
export type GraphEdge = { source: string; target: string }

export type GraphCanvasProps = {
  nodes: GraphNode[]
  edges: GraphEdge[]
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  title?: string
}

const W = 1000
const H = 640
const KIND_COLOR: Record<PageKind, string> = {
  entity: 'var(--type-entity)',
  concept: 'var(--type-concept)',
  source: 'var(--type-source)',
  query: 'var(--type-query)',
  overview: 'var(--type-overview)',
}

// SVG graph: force layout, click to select, drag to pan, wheel to zoom.
// Selection is controlled when selectedId is passed, otherwise kept internally.
export function GraphCanvas({ nodes, edges, selectedId, onSelect, title }: GraphCanvasProps) {
  const [hidden, setHidden] = useState<Set<PageKind>>(new Set())
  const [inner, setInner] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [view, setView] = useState({ x: 0, y: 0, k: 1 })
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null)

  const selected = selectedId === undefined ? inner : selectedId
  const select = (id: string | null) => {
    if (selectedId === undefined) setInner(id)
    onSelect?.(id)
  }

  const pos = useMemo(() => layoutGraph(nodes, edges, { width: W, height: H, padding: 90 }), [nodes, edges])
  const degree = useMemo(() => {
    const d = new Map<string, number>()
    for (const e of edges) {
      d.set(e.source, (d.get(e.source) ?? 0) + 1)
      d.set(e.target, (d.get(e.target) ?? 0) + 1)
    }
    return d
  }, [edges])
  const neighbors = useMemo(() => {
    const m = new Map<string, Set<string>>()
    for (const e of edges) {
      if (!m.has(e.source)) m.set(e.source, new Set())
      if (!m.has(e.target)) m.set(e.target, new Set())
      m.get(e.source)!.add(e.target)
      m.get(e.target)!.add(e.source)
    }
    return m
  }, [edges])

  useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      setView((v) => ({ ...v, k: Math.min(3, Math.max(0.5, v.k * Math.exp(-e.deltaY * 0.001))) }))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const shown = new Set(nodes.filter((n) => !hidden.has(n.kind)).map((n) => n.id))
  const visibleEdges = edges.filter((e) => shown.has(e.source) && shown.has(e.target))
  const counts = (k: PageKind) => nodes.filter((n) => n.kind === k).length
  const toggle = (k: PageKind) =>
    setHidden((h) => {
      const next = new Set(h)
      if (next.has(k)) next.delete(k)
      else next.add(k)
      return next
    })

  const focus = hover ?? selected
  const near = focus ? neighbors.get(focus) : undefined
  const isLit = (id: string) => !focus || id === focus || !!near?.has(id)
  const kinds = KIND_ORDER.filter((k) => nodes.some((n) => n.kind === k))

  return (
    <div className="relative flex size-full min-h-72 flex-col overflow-y-auto bg-graph-bg @container">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="order-2 min-h-72 w-full flex-1 cursor-grab touch-none select-none active:cursor-grabbing"
        role="group"
        aria-label="Knowledge graph"
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY, moved: false }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const box = e.currentTarget.getBoundingClientRect()
          const dx = ((e.clientX - d.x) * W) / box.width
          const dy = ((e.clientY - d.y) * H) / box.height
          if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 3) d.moved = true
          d.x = e.clientX
          d.y = e.clientY
          setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }))
        }}
        onPointerUp={() => {
          if (drag.current && !drag.current.moved) select(null)
          drag.current = null
        }}
      >
        <g
          transform={`translate(${view.x} ${view.y}) translate(${W / 2} ${H / 2}) scale(${view.k}) translate(${-W / 2} ${-H / 2})`}
        >
          {visibleEdges.map((e) => {
            const a = pos.get(e.source)
            const b = pos.get(e.target)
            if (!a || !b) return null
            const lit = focus ? e.source === focus || e.target === focus : true
            const active = !!focus && lit
            return (
              <line
                key={`${e.source}-${e.target}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={active ? 'var(--primary)' : 'var(--border)'}
                strokeWidth={active ? 1.75 : 1}
                opacity={lit ? 1 : 0.25}
              />
            )
          })}
          {nodes.map((n) => {
            const p = pos.get(n.id)
            if (!p || !shown.has(n.id)) return null
            const r = 6 + Math.min(degree.get(n.id) ?? 0, 6) * 1.4
            const lit = isLit(n.id)
            return (
              <g
                key={n.id}
                transform={`translate(${p.x} ${p.y})`}
                opacity={lit ? 1 : 0.3}
                role="button"
                tabIndex={0}
                aria-label={n.title}
                aria-pressed={selected === n.id}
                className="cursor-pointer outline-none"
                onPointerDown={(e) => e.stopPropagation()}
                onPointerEnter={() => setHover(n.id)}
                onPointerLeave={() => setHover(null)}
                onClick={(e) => {
                  e.stopPropagation()
                  select(selected === n.id ? null : n.id)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    select(selected === n.id ? null : n.id)
                  }
                }}
              >
                <circle
                  r={r}
                  fill={KIND_COLOR[n.kind]}
                  stroke={selected === n.id ? 'var(--foreground)' : 'var(--background)'}
                  strokeWidth={selected === n.id ? 3 : 2}
                />
                <text
                  y={r + 13}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={selected === n.id ? 600 : 400}
                  fill="var(--foreground)"
                >
                  {n.title.length > 24 ? n.title.slice(0, 23) + '…' : n.title}
                </text>
              </g>
            )
          })}
        </g>
      </svg>

      {title && (
        <div className="order-0 flex flex-wrap items-center gap-2 p-4 @3xl:absolute @3xl:top-4 @3xl:left-4 @3xl:p-0">
          <h2 className="text-sm font-semibold">{title}</h2>
          <span className="rounded-full bg-rail px-2.5 py-1 text-xs text-muted-foreground">{shown.size} pages</span>
          <span className="rounded-full bg-rail px-2.5 py-1 text-xs text-muted-foreground">
            {visibleEdges.length} links
          </span>
        </div>
      )}

      <div className="order-1 mx-4 grid shrink-0 gap-2 rounded-xl border border-border bg-background/95 p-3 shadow-card @3xl:absolute @3xl:top-4 @3xl:right-4 @3xl:mx-0 @3xl:w-56">
        <p className="text-xs font-medium text-muted-foreground">Filters</p>
        {kinds.map((k) => (
          <div key={k} className="flex items-center gap-2">
            <Checkbox id={`graph-kind-${k}`} checked={!hidden.has(k)} onCheckedChange={() => toggle(k)} />
            <span className="size-2.5 rounded-full" style={{ background: KIND_COLOR[k] }} />
            <Label htmlFor={`graph-kind-${k}`} className="font-normal">
              {KIND_LABEL[k]}
            </Label>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => setView({ x: 0, y: 0, k: 1 })}>
          Reset view
        </Button>
      </div>

      <ul className="order-3 m-4 grid shrink-0 gap-1.5 rounded-xl border border-border bg-background/95 p-3 text-xs shadow-card @3xl:absolute @3xl:bottom-4 @3xl:left-4 @3xl:m-0 @3xl:w-44">
        <li className="font-medium text-muted-foreground">Node types</li>
        {kinds.map((k) => (
          <li key={k} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: KIND_COLOR[k] }} />
            {KIND_LABEL[k]}
            <span className="ml-auto text-muted-foreground">{counts(k)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
