import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ZoomIn, ZoomOut, ArrowRight, Network } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import { PageHeader, LoadingState, ErrorState } from '@/components/shared/common'
import { Choice } from '@/components/shared/preferences'
import { useT } from '@/i18n'
import { useDemo } from '@/stores/demo'
import { fixtures, useWorkspace } from '@/mocks/service'
export function Component() {
  const t = useT(),
    { wid = 'ml' } = useParams(),
    locale = useDemo((s) => s.locale)
  const { data, isPending, isError, refetch } = useWorkspace(wid)
  const [selected, setSelected] = useState<string | null>(null),
    [overlay, setOverlay] = useState(false),
    [zoom, setZoom] = useState(1),
    [filter, setFilter] = useState('all')
  const nodes = fixtures.graph.filter(
      (n) => n.wid === wid && data?.wiki.some((p) => p.id === n.id) && (filter === 'all' || n.mastery < 0.6),
    ),
    edges = fixtures.edges.filter(
      (e) => e.wid === wid && nodes.some((n) => n.id === e.from) && nodes.some((n) => n.id === e.to),
    )
  const current = nodes.find((n) => n.id === selected) ?? nodes[0]
  return (
    <div className="page">
      <PageHeader title={t('graph')} description={t('graphBody')} />
      <div className="row justify-between">
        <div className="row">
          <label className="row">
            <Switch checked={overlay} onCheckedChange={setOverlay} />
            {t('overlay')}
          </label>
          <Choice
            label={t('mastery')}
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: t('all') },
              { value: 'weak', label: t('emerging') },
            ]}
          />
        </div>
        <div className="row">
          <Button
            variant="outline"
            size="icon"
            disabled={zoom <= 0.6}
            aria-label={t('zoomOut')}
            onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}
          >
            <ZoomOut size={18} />
          </Button>
          <span className="muted text-xs tabular-nums">{Math.round(zoom * 100)}%</span>
          <Button
            variant="outline"
            size="icon"
            disabled={zoom >= 1.6}
            aria-label={t('zoomIn')}
            onClick={() => setZoom((z) => Math.min(1.6, z + 0.2))}
          >
            <ZoomIn size={18} />
          </Button>
        </div>
      </div>
      {isPending ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState retry={() => void refetch()} />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_280px]">
          <div className="hero-visual min-w-0 overflow-hidden rounded-xl border bg-card">
            <svg viewBox="0 0 660 480" className="max-h-[560px] min-h-72 w-full" role="img" aria-label={t('graph')}>
              <g transform={`translate(${330 * (1 - zoom)},${240 * (1 - zoom)}) scale(${zoom})`}>
                {edges.map((e) => {
                  const a = nodes.find((n) => n.id === e.from)!,
                    b = nodes.find((n) => n.id === e.to)!
                  return <line key={e.from} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="graph-line" />
                })}
                {nodes.map((n) => {
                  const color = overlay
                    ? n.mastery < 0.4
                      ? 'var(--mastery-low)'
                      : n.mastery < 0.6
                        ? 'var(--mastery-mid)'
                        : 'var(--mastery-high)'
                    : 'var(--graph-node)'
                  return (
                    <g
                      key={n.id}
                      role="button"
                      tabIndex={0}
                      aria-label={n.title[locale]}
                      aria-pressed={current?.id === n.id}
                      onClick={() => setSelected(n.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelected(n.id)
                        }
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={current?.id === n.id ? 36 : 27}
                        fill="var(--card)"
                        stroke={color}
                        strokeWidth={current?.id === n.id ? 3 : 1.5}
                      />
                      <circle cx={n.x} cy={n.y} r="8" fill={color} />
                      <text x={n.x} y={n.y + 60} textAnchor="middle" fill="var(--foreground)" fontSize="13">
                        {n.title[locale]}
                      </text>
                    </g>
                  )
                })}
              </g>
            </svg>
          </div>
          <aside className="panel stack">
            <Network className="text-primary" />
            {current && (
              <>
                <h2 className="!text-xl">{current.title[locale]}</h2>
                <p className="muted text-xs">{t('sample')}</p>
                <p className="text-sm">
                  {t('mastery')} · {Math.round(current.mastery * 100)}%
                </p>
                <Progress value={current.mastery * 100} aria-label={t('mastery')} />
                <p className="muted text-xs">
                  {t(current.mastery < 0.4 ? 'emerging' : current.mastery < 0.6 ? 'developing' : 'confident')}
                </p>
                <Button asChild variant="outline">
                  <Link to={`/app/w/${wid}/wiki/${current.id}`}>
                    {t('openPage')}
                    <ArrowRight size={15} />
                  </Link>
                </Button>
              </>
            )}
            <hr />
            <div className="stack !gap-2">
              {nodes.map((n) => (
                <Button
                  key={n.id}
                  variant={current?.id === n.id ? 'secondary' : 'ghost'}
                  className="justify-start !whitespace-normal"
                  onClick={() => setSelected(n.id)}
                >
                  {n.title[locale]}
                </Button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
