import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ProcessStatusBadge, type ProcessStatus } from './process-status-badge'

export function UploadQueueItem({
  name,
  size,
  status,
  progress,
  error,
  onRetry,
  onCancel,
  onRemove,
  onPreview,
}: {
  name: string
  size?: number
  status: ProcessStatus
  progress?: number
  error?: string
  onRetry?: () => void
  onCancel?: () => void
  onRemove?: () => void
  onPreview?: () => void
}) {
  return (
    <li className="grid min-w-0 gap-3 rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 basis-32">
          <p className="text-sm font-medium break-words">{name}</p>
          {size !== undefined && (
            <p className="text-xs text-muted-foreground">
              {(size / 1024).toLocaleString(undefined, { maximumFractionDigits: 1 })} KB
            </p>
          )}
        </div>
        <ProcessStatusBadge status={status} />
      </div>
      {status === 'running' && (
        <Progress
          value={progress == null ? null : Math.max(0, Math.min(100, progress))}
          aria-label={`Upload progress for ${name}`}
        />
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {status === 'failed' && onRetry && (
          <Button type="button" size="sm" variant="outline" onClick={onRetry}>
            Retry
          </Button>
        )}
        {(status === 'running' || status === 'queued') && onCancel && (
          <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        {status === 'completed' && onPreview && (
          <Button type="button" size="sm" variant="outline" onClick={onPreview}>
            Preview
          </Button>
        )}
        {['completed', 'failed', 'cancelled'].includes(status) && onRemove && (
          <Button type="button" size="sm" variant="ghost" onClick={onRemove}>
            Remove
          </Button>
        )}
      </div>
    </li>
  )
}
