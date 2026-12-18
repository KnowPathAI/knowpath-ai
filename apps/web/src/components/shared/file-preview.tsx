import { useState, type ReactNode } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from './empty-state'

export function FilePreview({
  name,
  src,
  kind,
  text,
  loading = false,
  error,
  onRetry,
  toolbar,
}: {
  name: string
  src?: string
  kind: 'image' | 'pdf' | 'video' | 'audio' | 'text' | 'unsupported'
  text?: string
  loading?: boolean
  error?: string
  onRetry?: () => void
  toolbar?: ReactNode
}) {
  const [failedSource, setFailedSource] = useState<string>()
  let valid: string | undefined
  try {
    if (src && /^(https?:|blob:)$/.test(new URL(src, 'https://preview.invalid').protocol)) valid = src
  } catch {
    valid = undefined
  }
  const failure = error || (failedSource && failedSource === src ? 'The preview could not be loaded.' : undefined)
  return (
    <section aria-label={`Preview ${name}`} aria-busy={loading} className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="min-w-0 text-sm font-semibold break-words">{name}</h3>
        <div className="flex flex-wrap gap-2">
          {toolbar}
          {valid && (
            <Button variant="outline" size="sm" asChild>
              <a href={valid} download={name} target="_blank" rel="noopener noreferrer">
                Download
              </a>
            </Button>
          )}
        </div>
      </div>
      {loading ? (
        <div role="status" aria-label="Loading preview">
          <Skeleton className="h-64" />
        </div>
      ) : failure ? (
        <Alert tone="danger" title="Preview unavailable">
          {failure}
          {onRetry && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => {
                setFailedSource(undefined)
                onRetry()
              }}
            >
              Try again
            </Button>
          )}
        </Alert>
      ) : kind === 'text' && text !== undefined ? (
        <pre className="max-h-96 overflow-auto rounded-xl bg-rail p-4 text-sm whitespace-pre-wrap break-words">
          {text}
        </pre>
      ) : valid && kind === 'image' ? (
        <img
          src={valid}
          alt={name}
          onError={() => setFailedSource(src)}
          className="max-h-96 w-full rounded-xl object-contain"
        />
      ) : valid && kind === 'pdf' ? (
        <iframe
          title={`PDF preview: ${name}`}
          src={valid}
          sandbox=""
          className="h-96 w-full rounded-xl border border-border"
        />
      ) : valid && kind === 'video' ? (
        <video
          src={valid}
          controls
          aria-label={name}
          onError={() => setFailedSource(src)}
          className="max-h-96 w-full rounded-xl"
        />
      ) : valid && kind === 'audio' ? (
        <audio src={valid} controls aria-label={name} onError={() => setFailedSource(src)} className="w-full" />
      ) : (
        <EmptyState
          title="No preview available"
          description="Download the file to open it with a compatible application."
        />
      )}
    </section>
  )
}
