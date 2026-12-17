import { CheckCircle2, Clock3, Loader2, XCircle, Ban } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export type ProcessStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled'
const states = {
  queued: { tone: 'warning', icon: Clock3, label: 'Queued' },
  running: { tone: 'info', icon: Loader2, label: 'In progress' },
  completed: { tone: 'success', icon: CheckCircle2, label: 'Completed' },
  failed: { tone: 'danger', icon: XCircle, label: 'Failed' },
  cancelled: { tone: 'neutral', icon: Ban, label: 'Cancelled' },
} as const

export function ProcessStatusBadge({ status, label }: { status: ProcessStatus; label?: string }) {
  const state = states[status]
  return (
    <Badge tone={state.tone} icon={state.icon} role="status">
      {label ?? state.label}
    </Badge>
  )
}
