import { useT } from '@/i18n'
import { Badge } from '@/components/ui/badge'
import type { Source } from '@/mocks/service'
export function StatusBadge({ status }: { status: Source['status'] }) {
  const t = useT()
  return (
    <Badge
      role="status"
      aria-live="polite"
      aria-atomic="true"
      variant="outline"
      className={status === 'INDEXED' ? 'text-success' : status === 'FAILED' ? 'text-destructive' : 'text-warning'}
    >
      <span aria-hidden>●</span>
      {t(status)}
    </Badge>
  )
}
