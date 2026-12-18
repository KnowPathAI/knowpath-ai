import { cn } from 'cn'

const DONUT_COLORS = [
  'var(--type-entity)',
  'var(--type-concept)',
  'var(--type-source)',
  'var(--type-query)',
  'var(--type-overview)',
]

export function DonutChart({ data, className }: { data: Array<{ label: string; value: number }>; className?: string }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  const r = 40
  const c = 2 * Math.PI * r
  return (
    <div className={cn('flex items-center gap-6', className)}>
      <svg viewBox="0 0 100 100" className="size-32 -rotate-90" role="img" aria-label="Donut chart">
        {data.map((d, i) => {
          const len = (d.value / total) * c
          const offset = data.slice(0, i).reduce((s, x) => s + (x.value / total) * c, 0)
          return (
            <circle
              key={d.label}
              cx={50}
              cy={50}
              r={r}
              fill="none"
              stroke={DONUT_COLORS[i % DONUT_COLORS.length]}
              strokeWidth={14}
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
            />
          )
        })}
      </svg>
      <ul className="grid gap-1.5 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
            {d.label}
            <span className="ml-auto pl-4 text-muted-foreground">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
