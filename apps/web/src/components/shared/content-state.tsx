import type { ReactNode } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from './empty-state'

export function ContentState({
  state,
  emptyTitle,
  emptyDescription,
  onRetry,
  children,
}: {
  state: string | null
  emptyTitle: string
  emptyDescription: string
  onRetry: () => void
  children: ReactNode
}) {
  if (state === 'loading')
    return (
      <div role="status" aria-label="Loading content" className="grid gap-4 p-6">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-20 w-3/4" />
        <span className="sr-only">Loading content…</span>
      </div>
    )
  if (state === 'error')
    return (
      <div className="grid gap-4 p-6">
        <Alert tone="danger" title="Content could not be loaded">
          Try loading this view again.
        </Alert>
        <Button variant="outline" onClick={onRetry} className="w-fit">
          Try again
        </Button>
      </div>
    )
  if (state === 'empty')
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={
          <Button variant="outline" onClick={onRetry}>
            Show sample content
          </Button>
        }
      />
    )
  return children
}
