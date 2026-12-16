import { cn } from 'cn'
import { Sparkline } from '@/components/charts/sparkline'

export function KpiCard({
  label,
  value,
  delta,
  series,
}: {
  label: string
  value: string
  delta?: number
  series?: number[]
}) {
  return (
    <div className="flex items-end justify-between gap-3 rounded-xl border border-border bg-background p-4">
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
        {delta !== undefined && (
          <p className={cn('mt-0.5 text-xs font-medium', delta >= 0 ? 'text-success' : 'text-danger')}>
            {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}% vs previous
          </p>
        )}
      </div>
      {series && <Sparkline data={series} />}
    </div>
  )
}
