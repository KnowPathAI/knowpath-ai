import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { layoutGraph } from '@/lib/graph-layout'
import type { GraphEdge, GraphNode } from '@/components/shared/graph-canvas'
import type { PageKind } from '@/types/kb'
import { wikiHref } from '@/mocks/wiki'

const colors: Record<PageKind, string> = {
  concept: 'var(--type-concept)',
  source: 'var(--type-source)',
  overview: 'var(--type-overview)',
  entity: 'var(--type-entity)',
  query: 'var(--type-query)',
}
export function KnowledgeCanvas({ nodes, edges, center }: { nodes: GraphNode[]; edges: GraphEdge[]; center: string }) {
  const navigate = useNavigate()
  const positions = useMemo(() => layoutGraph(nodes, edges, { width: 1000, height: 640, padding: 110 }), [nodes, edges])
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 })
  const drag = useRef<{ x: number; y: number } | null>(null)
  const zoom = (delta: number) =>
    setView((value) => ({ ...value, zoom: Math.max(0.6, Math.min(2.5, value.zoom + delta)) }))
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-graph-bg">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background p-3">
        <p className="text-xs text-muted-foreground">
          {nodes.length} nodes · {edges.length} links · larger nodes have more connections
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => zoom(-0.2)}
            disabled={view.zoom <= 0.6}
            aria-label="Zoom out"
          >
            −
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => zoom(0.2)}
            disabled={view.zoom >= 2.5}
            aria-label="Zoom in"
          >
            +
          </Button>
          <Button variant="outline" size="sm" onClick={() => setView({ x: 0, y: 0, zoom: 1 })}>
            Reset view
          </Button>
        </div>
      </div>
      <svg
        viewBox="0 0 1000 640"
        role="group"
        aria-label="Knowledge graph. Arrow keys pan; plus and minus zoom. Select a node to open its page."
        tabIndex={0}
        className="min-h-80 w-full cursor-grab touch-none focus-visible:ring-2 focus-visible:ring-ring"
        onKeyDown={(event) => {
          const offsets: Record<string, [number, number]> = {
            ArrowLeft: [40, 0],
            ArrowRight: [-40, 0],
            ArrowUp: [0, 40],
            ArrowDown: [0, -40],
          }
          if (event.target !== event.currentTarget) return
          if (offsets[event.key]) {
            event.preventDefault()
            const [x, y] = offsets[event.key]
            setView((value) => ({ ...value, x: value.x + x, y: value.y + y }))
          }
          if (event.key === '+' || event.key === '=') {
            event.preventDefault()
            zoom(0.2)
          }
          if (event.key === '-') {
            event.preventDefault()
            zoom(-0.2)
          }
        }}
        onPointerDown={(event) => {
          if ((event.target as Element).closest('a')) return
          drag.current = { x: event.clientX, y: event.clientY }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!drag.current) return
          const box = event.currentTarget.getBoundingClientRect()
          const x = ((event.clientX - drag.current.x) * 1000) / box.width
          const y = ((event.clientY - drag.current.y) * 640) / box.height
          setView((value) => ({ ...value, x: value.x + x, y: value.y + y }))
          drag.current = { x: event.clientX, y: event.clientY }
        }}
        onPointerUp={() => {
          drag.current = null
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
      >
        <g transform={`translate(${view.x + 500} ${view.y + 320}) scale(${view.zoom}) translate(-500 -320)`}>
          {edges.map((edge) => {
            const from = positions.get(edge.source)!
            const to = positions.get(edge.target)!
            return (
              <line
                key={`${edge.source}-${edge.target}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="var(--border)"
                strokeWidth={2}
              />
            )
          })}
          {nodes.map((node) => {
            const position = positions.get(node.id)!
            const degree = edges.filter((edge) => edge.source === node.id || edge.target === node.id).length
            const radius = 15 + Math.min(6, degree) * 3
            return (
              <a
                key={node.id}
                href={wikiHref('/wiki', node.id)}
                aria-label={`Open ${node.title}`}
                className="group outline-none"
                onClick={(event) => {
                  event.preventDefault()
                  navigate(wikiHref('/wiki', node.id))
                }}
              >
                <circle
                  cx={position.x}
                  cy={position.y}
                  r={radius + 10}
                  fill="transparent"
                  className="group-focus-visible:stroke-primary"
                  strokeWidth={3}
                />
                <circle
                  cx={position.x}
                  cy={position.y}
                  r={radius}
                  fill={colors[node.kind]}
                  stroke={center === node.id ? 'var(--foreground)' : 'var(--background)'}
                  strokeWidth={center === node.id ? 4 : 2}
                  className="group-hover:stroke-primary"
                />
                <text
                  x={position.x}
                  y={position.y + radius + 22}
                  textAnchor="middle"
                  fill="var(--foreground)"
                  fontSize={16}
                >
                  {node.title}
                </text>
                <title>
                  {node.title}: {degree} connections. Open wiki page.
                </title>
              </a>
            )
          })}
        </g>
      </svg>
      <p className="px-4 pb-4 text-xs text-muted-foreground">
        Click a node to read its page. Drag to pan, or focus the canvas and use arrow keys.
      </p>
    </div>
  )
}
