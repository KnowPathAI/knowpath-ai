import { cn } from 'cn'

// Single-value ring. Stroke colours are tokens (SVG attributes cannot take classes for var()).
export function ScoreRing({
  value,
  pass = true,
  tone,
  className,
}: {
  value: number
  pass?: boolean
  tone?: 'primary'
  className?: string
}) {
  const r = 42
  const c = 2 * Math.PI * r
  return (
    <div className={cn('relative size-32', className)}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={`Score ${value}%`}>
        <circle cx={50} cy={50} r={r} fill="none" stroke="var(--rail)" strokeWidth={10} />
        <circle
          cx={50}
          cy={50}
          r={r}
          fill="none"
          stroke={tone === 'primary' ? 'var(--primary)' : pass ? 'var(--success)' : 'var(--warning)'}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={`${(value / 100) * c} ${c}`}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold">{value}%</span>
    </div>
  )
}
