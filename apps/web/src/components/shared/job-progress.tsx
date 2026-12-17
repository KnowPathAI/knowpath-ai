import type { ReactNode } from 'react'
import { Progress } from '@/components/ui/progress'
import { ProcessStatusBadge, type ProcessStatus } from './process-status-badge'

export function JobProgress({
  title,
  status,
  progress,
  steps = [],
  error,
  actions,
}: {
  title: string
  status: ProcessStatus
  progress?: number
  steps?: { id: string; label: string; status: ProcessStatus }[]
  error?: string
  actions?: ReactNode
}) {
  const value = status === 'completed' ? 100 : progress === undefined ? null : Math.max(0, Math.min(100, progress))
  return (
    <section
      aria-label={title}
      aria-busy={status === 'running'}
      className="grid min-w-0 gap-3 rounded-xl border border-border p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="min-w-0 text-sm font-semibold break-words">{title}</h3>
        <ProcessStatusBadge status={status} />
      </div>
      <Progress value={value} aria-label={`${title} progress`} />
      {value !== null && <p className="text-xs text-muted-foreground">{Math.round(value)}%</p>}
      {steps.length > 0 && (
        <ol aria-label="Processing steps" className="grid gap-2">
          {steps.map((step) => (
            <li key={step.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="min-w-0 break-words">{step.label}</span>
              <ProcessStatusBadge status={step.status} />
            </li>
          ))}
        </ol>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </section>
  )
}
