import { cn } from 'cn'
import { Axes } from './chart-axes'
import { H, PAD, scale, W, type Point } from './chart-scale'

export function BarChart({ data, className }: { data: Point[]; className?: string }) {
  const s = scale(data)
  const slot = (W - PAD.l - PAD.r) / Math.max(data.length, 1)
  const bw = slot * 0.62
  const x = (i: number) => PAD.l + (i + 0.5) * slot
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn('w-full', className)} role="img" aria-label="Bar chart">
      <Axes data={data} {...s} x={x} />
      {data.map((d, i) => (
        <rect
          key={d.label}
          x={x(i) - bw / 2}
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
