import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ContentState } from '@/components/shared/content-state'

export function WikiState({
  children,
  emptyTitle = 'No wiki pages yet',
  emptyDescription = 'Add a source to start building your knowledge wiki.',
}: {
  children: ReactNode
  emptyTitle?: string
  emptyDescription?: string
}) {
  const [params, setParams] = useSearchParams()
  return (
    <ContentState
      state={params.get('state')}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      onRetry={() => {
        const next = new URLSearchParams(params)
        next.delete('state')
        setParams(next, { replace: true })
      }}
    >
      {children}
    </ContentState>
  )
}
