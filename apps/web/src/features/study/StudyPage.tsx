import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

export function StudyPage({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  const [params, setParams] = useSearchParams()
  const state = params.get('state')
  return (
    <section className="mx-auto grid min-w-0 max-w-5xl gap-6 p-4 sm:p-8 [&>*]:min-w-0 [&_button]:max-w-full [&_button]:whitespace-normal">
      <PageHeader title={title} description={description} />
      {state === 'loading' ? (
        <div role="status" aria-label="Loading study content" className="grid gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-64" />
        </div>
      ) : state === 'empty' ? (
        <EmptyState title="Nothing to study yet" description="Add wiki content to begin learning." />
      ) : state === 'error' ? (
        <div className="grid gap-4">
          <Alert tone="danger" title="Could not load study content">
            Try loading this page again.
          </Alert>
          <Button
            variant="outline"
            onClick={() =>
              setParams((current) => {
                const next = new URLSearchParams(current)
                next.delete('state')
                return next
              })
            }
          >
            Try again
          </Button>
        </div>
      ) : (
        children
      )}
    </section>
  )
}
