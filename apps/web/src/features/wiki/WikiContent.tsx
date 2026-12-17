import { lazy, Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import type { WikiDocument } from '@/mocks/wiki'

const Markdown = lazy(() => import('./WikiMarkdown').then((module) => ({ default: module.WikiMarkdown })))

export function WikiContent({ content, pages }: { content: string; pages: WikiDocument[] }) {
  return (
    <Suspense
      fallback={
        <div role="status" aria-label="Loading Markdown preview">
          <Skeleton className="h-40 w-full" />
        </div>
      }
    >
      <Markdown content={content} pages={pages} />
    </Suspense>
  )
}
