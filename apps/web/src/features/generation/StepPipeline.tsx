import type { ProcessStatus } from '@/components/shared/process-status-badge'
import { ProcessStatusBadge } from '@/components/shared/process-status-badge'
import { cn } from 'cn'

const BADGE_LABEL: Record<ProcessStatus, string> = {
  queued: 'Waiting',
  running: 'Working',
  completed: 'Done',
  failed: 'Failed',
  cancelled: 'Cancelled',
}

// The steps of a job laid out horizontally: a bar that fills as the step starts, its name, and its status badge.
export function StepPipeline({ steps }: { steps: { id: string; label: string; status: ProcessStatus }[] }) {
  return (
    <ol className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {steps.map((step) => (
        <li key={step.id} className="grid gap-2">
          <span
            aria-hidden
            className={cn(
              'h-1 rounded-full transition-colors duration-500',
              step.status === 'queued' && 'bg-border',
              (step.status === 'running' || step.status === 'completed') && 'bg-primary',
              step.status === 'failed' && 'bg-danger',
              step.status === 'running' && 'animate-pulse',
            )}
          />
          <span className={cn('text-sm font-medium', step.status === 'queued' && 'text-muted-foreground')}>
            {step.label}
          </span>
          <span className="w-fit">
            <ProcessStatusBadge status={step.status} label={BADGE_LABEL[step.status]} />
          </span>
        </li>
      ))}
    </ol>
  )
}
