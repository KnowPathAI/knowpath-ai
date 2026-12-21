import type { LucideIcon } from 'lucide-react'
import { cn } from 'cn'
import { Icon } from '@/components/ui/icon'

export function StatCard({
  icon,
  label,
  value,
  delta,
  tone = 'neutral',
}: {
  icon: LucideIcon
  label: string
  value: string
  delta?: number
  tone?: 'neutral' | 'primary'
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-background p-4">
      <span
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-xl',
          tone === 'primary' ? 'bg-primary text-primary-foreground' : 'bg-rail text-muted-foreground',
        )}
      >
        <Icon icon={icon} size="md" />
      </span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="flex items-baseline gap-2">
          <span className="text-2xl font-semibold tracking-tight">{value}</span>
          {delta !== undefined && (
            <span className={cn('text-xs font-medium', delta >= 0 ? 'text-success' : 'text-danger')}>
              {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}%
            </span>
          )}
        </p>
      </div>
    </div>
  )
}
