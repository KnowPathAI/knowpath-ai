import { cn } from 'cn'
import { Axes } from './chart-axes'
import { H, scale, W, type Point } from './chart-scale'

export function LineChart({ data, className }: { data: Point[]; className?: string }) {
  const s = scale(data)
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${s.x(i)},${s.y(d.value)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn('w-full', className)} role="img" aria-label="Line chart">
      <Axes data={data} {...s} />
      <path d={path} fill="none" stroke="var(--primary)" strokeWidth={1.75} />
      {data.map((d, i) => (
        <circle
          key={d.label}
          cx={s.x(i)}
          cy={s.y(d.value)}
          r={2.5}
          fill="var(--background)"
          stroke="var(--primary)"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  )
}
