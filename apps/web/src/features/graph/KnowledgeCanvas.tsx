import { useEffect, useMemo, useRef, useState } from 'react'
import { Maximize, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { layoutGraph } from '@/lib/graph-layout'
import type { GraphEdge, GraphNode } from '@/components/shared/graph-canvas'
import type { PageKind } from '@/types/kb'
import { Tooltip } from '@/components/ui/tooltip'

const colors: Record<PageKind, string> = {
  concept: 'var(--type-concept)',
  source: 'var(--type-source)',
  overview: 'var(--type-overview)',
  entity: 'var(--type-entity)',
  query: 'var(--type-query)',
}
export function KnowledgeCanvas({
  nodes,
  edges,
  center,
  onSelect,
}: {
  nodes: GraphNode[]
  edges: GraphEdge[]
  center: string
  onSelect: (id: string) => void
}) {
  const canvas = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState({ width: 1000, height: 360 })
  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: Math.max(1, entry.contentRect.width), height: Math.max(1, entry.contentRect.height) })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const positions = useMemo(() => {
    const linkedIds = new Set(edges.flatMap((edge) => [edge.source, edge.target]))
    const connected = nodes.filter((node) => linkedIds.has(node.id))
    const isolated = nodes.filter((node) => !linkedIds.has(node.id))
    const result = layoutGraph(connected, edges, { width: isolated.length ? 800 : 1000, height: 360, padding: 80 })
    if (isolated.length)
      result.forEach((position) => {
        position.x += 160
      })
    isolated.forEach((node, index) =>
      result.set(node.id, {
        x: connected.length ? 100 : 160 + (index % 4) * 220,
        y: connected.length ? 90 + index * 100 : 100 + Math.floor(index / 4) * 150,
      }),
    )
    return result
  }, [nodes, edges])
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 })
  useEffect(() => {
    const element = svg.current
    if (!element) return
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      const matrix = element.getScreenCTM()
      if (!matrix) return
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
      const { width, height } = element.viewBox.baseVal
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1
      setView((value) => {
        const zoom = Math.max(0.6, Math.min(2.5, value.zoom * Math.exp(-event.deltaY * unit * 0.001)))
        const ratio = zoom / value.zoom
        const x = point.x - width / 2
        const y = point.y - height / 2
        return { zoom, x: x - (x - value.x) * ratio, y: y - (y - value.y) * ratio }
      })
    }
    // React's delegated wheel listener is passive; a native listener must cancel page scrolling.
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [])
  const focus = positions.get(center) ?? { x: 500, y: 180 }
  const drag = useRef<{ x: number; y: number } | null>(null)
  const zoom = (delta: number) =>
    setView((value) => ({ ...value, zoom: Math.max(0.6, Math.min(2.5, value.zoom + delta)) }))
  return (
    <div ref={canvas} className="relative h-full min-h-80 overflow-hidden bg-graph-bg">
      <div
        role="group"
        aria-label="Canvas controls"
        className="absolute right-4 bottom-4 z-10 flex gap-1 rounded-xl border border-border bg-background p-1"
      >
        <Tooltip label="Zoom out">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => zoom(-0.2)}
            disabled={view.zoom <= 0.6}
            aria-label="Zoom out"
          >
            <Minus aria-hidden="true" />
          </Button>
        </Tooltip>
        <Tooltip label="Zoom in">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => zoom(0.2)}
            disabled={view.zoom >= 2.5}
            aria-label="Zoom in"
          >
            <Plus aria-hidden="true" />
          </Button>
        </Tooltip>
        <Tooltip label="Reset view">
          <Button variant="ghost" size="icon" aria-label="Reset view" onClick={() => setView({ x: 0, y: 0, zoom: 1 })}>
            <Maximize aria-hidden="true" />
          </Button>
        </Tooltip>
      </div>
      <svg
        ref={svg}
        viewBox={`0 0 ${size.width} ${size.height}`}
        role="group"
        aria-label="Knowledge graph. Arrow keys pan; plus and minus zoom. Scroll to zoom. Select a node to read its wiki page."
        tabIndex={0}
        className="h-full min-h-80 w-full cursor-grab touch-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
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
          if ((event.target as Element).closest('[role=button]')) return
          drag.current = { x: event.clientX, y: event.clientY }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!drag.current) return
          const box = event.currentTarget.getBoundingClientRect()
          const scale = Math.min(box.width / size.width, box.height / size.height)
          const x = (event.clientX - drag.current.x) / scale
          const y = (event.clientY - drag.current.y) / scale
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
        <g
          transform={`translate(${view.x + size.width / 2} ${view.y + size.height / 2}) scale(${view.zoom}) translate(${-focus.x} ${-focus.y})`}
        >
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
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`Read ${node.title}`}
                className="group cursor-pointer outline-none"
                onClick={() => onSelect(node.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onSelect(node.id)
                  }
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
                  {node.title}: {degree} connections. Read wiki page.
                </title>
              </g>
            )
          })}
        </g>
      </svg>
    </div>
  )
}
