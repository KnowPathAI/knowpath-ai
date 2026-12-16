import { CheckCircle2, Clock3, Loader2, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { SourceStatus } from '@/types/kb'

const MAP = {
  ready: { tone: 'success', icon: CheckCircle2, label: 'Ready' },
  parsing: { tone: 'info', icon: Loader2, label: 'Parsing' },
  pending: { tone: 'warning', icon: Clock3, label: 'Pending' },
  failed: { tone: 'danger', icon: XCircle, label: 'Failed' },
} as const

export function StatusBadge({ status }: { status: SourceStatus }) {
  const { tone, icon, label } = MAP[status]
  return (
    <Badge tone={tone} icon={icon} role="status">
      {label}
    </Badge>
  )
}
