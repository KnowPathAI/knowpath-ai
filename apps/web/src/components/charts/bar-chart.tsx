import { cn } from 'cn'
import { Axes } from './chart-axes'
import { H, PAD, scale, W, type Point } from './chart-scale'

export function BarChart({ data, className }: { data: Point[]; className?: string }) {
  const s = scale(data)
  const bw = ((W - PAD.l - PAD.r) / data.length) * 0.62
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn('w-full', className)} role="img" aria-label="Bar chart">
      <Axes data={data} {...s} />
      {data.map((d, i) => (
        <rect
          key={d.label}
          x={s.x(i) - bw / 2}
          y={s.y(d.value)}
          width={bw}
          height={H - PAD.b - s.y(d.value)}
          rx={3}
          fill="var(--primary)"
        />
      ))}
    </svg>
  )
}
