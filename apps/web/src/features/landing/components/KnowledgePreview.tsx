import { useDemo } from '@/stores/demo'
import { useT } from '@/i18n'
import { fixtures } from '@/mocks/service'
export function KnowledgePreview() {
  const t = useT(),
    locale = useDemo((s) => s.locale)
  const nodes = fixtures.graph.filter((n) => n.wid === 'ml')
  return (
    <div className="hero-visual relative min-h-[340px] overflow-hidden rounded-2xl border bg-card">
      <svg viewBox="0 0 620 450" className="w-full" aria-label={t('graph')} role="img">
        <circle cx="310" cy="225" r="170" fill="none" stroke="var(--border)" strokeDasharray="3 8" />
        {fixtures.edges
          .filter((e) => e.wid === 'ml')
          .map((e) => {
            const a = nodes.find((n) => n.id === e.from)!,
              b = nodes.find((n) => n.id === e.to)!
            return <path key={e.from} d={`M${a.x} ${a.y} Q310 225 ${b.x} ${b.y}`} className="graph-line" />
          })}
        {nodes.map((n, i) => (
          <g key={n.id}>
            <circle
              cx={n.x}
              cy={n.y}
              r={i === 0 ? 38 : 26}
              fill={i === 0 ? 'var(--primary)' : 'var(--accent)'}
              stroke="var(--primary)"
            />
            <text
              x={n.x}
              y={n.y + 5}
              textAnchor="middle"
              fill={i === 0 ? 'var(--primary-foreground)' : 'var(--primary)'}
              fontSize="14"
            >
              {['ML', '↗', '◎'][i]}
            </text>
            <rect x={n.x - 85} y={n.y + 48} width="170" height="32" rx="8" fill="var(--card)" stroke="var(--border)" />
            <text x={n.x} y={n.y + 69} textAnchor="middle" fill="var(--foreground)" fontSize="12">
              {n.title[locale]}
            </text>
          </g>
        ))}
      </svg>
      <div className="absolute bottom-5 left-5 row rounded-lg border bg-card px-3 py-2 text-xs text-muted-foreground">
        <span className="size-1.5 rounded-full bg-success" />
        {t('sample')} · {t('knowledge')}
      </div>
    </div>
  )
}
