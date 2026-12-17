import type { SourceStatus } from '@/types/kb'
import { ProcessStatusBadge, type ProcessStatus } from './process-status-badge'

const states: Record<SourceStatus, { status: ProcessStatus; label: string }> = {
  ready: { status: 'completed', label: 'Ready' },
  parsing: { status: 'running', label: 'Parsing' },
  pending: { status: 'queued', label: 'Pending' },
  failed: { status: 'failed', label: 'Failed' },
}

export function StatusBadge({ status }: { status: SourceStatus }) {
  return <ProcessStatusBadge {...states[status]} />
}
