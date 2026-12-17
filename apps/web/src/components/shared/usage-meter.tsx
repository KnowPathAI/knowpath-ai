import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'

export function UsageMeter({
  label,
  used,
  limit,
  unit = '',
  warningAt = 0.8,
}: {
  label: string
  used: number
  limit?: number | null
  unit?: string
  warningAt?: number
}) {
  const amount = Number.isFinite(used) ? Math.max(0, used) : 0
  const unlimited = limit == null
  const cap = unlimited ? undefined : Math.max(0, limit)
  const ratio = cap === undefined ? 0 : cap === 0 ? (amount > 0 ? Infinity : 1) : amount / cap
  const exceeded = !unlimited && ratio >= 1
  const warning = !unlimited && ratio >= Math.max(0, Math.min(1, warningAt))
  return (
    <section aria-label={label} className="grid min-w-0 gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium">{label}</h3>
        {warning && <Badge tone={exceeded ? 'danger' : 'warning'}>{exceeded ? 'Limit reached' : 'Near limit'}</Badge>}
      </div>
      <p className="text-sm text-muted-foreground">
        {amount.toLocaleString()} {unit} / {unlimited ? 'Unlimited' : `${cap?.toLocaleString()} ${unit}`}
      </p>
      {!unlimited && <Progress aria-label={`${label} usage`} value={Math.min(100, ratio * 100)} />}
    </section>
  )
}
