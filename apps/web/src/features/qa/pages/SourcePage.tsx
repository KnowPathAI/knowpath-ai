import { useEffect, useRef } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { EmptyState } from '@/components/shared/empty-state'
import { qaDocuments } from '@/mocks/qa-admin'

// The page of a cited source: the whole document, scrolled to the cited chunk and highlighted.
export function SourcePage() {
  const { docId } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const chunkId = params.get('chunk')
  const doc = qaDocuments.find((d) => d.id === docId)
  const cited = useRef<HTMLElement>(null)
  useEffect(() => {
    cited.current?.scrollIntoView?.({ block: 'center' })
  }, [docId, chunkId])

  if (!doc)
    return (
      <div className="mx-auto max-w-[800px] p-4 sm:p-8">
        <EmptyState
          title="Source not found"
          description="This document does not exist or was removed."
          action={
            <Button asChild variant="outline">
              <Link to="/qa">Back to chat</Link>
            </Button>
          }
        />
      </div>
    )

  return (
    <div className="mx-auto grid max-w-[800px] gap-6 p-4 sm:p-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="flex w-fit items-center gap-2 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <Icon icon={ArrowLeft} /> Back to chat
      </button>
      <header>
        <h1 className="text-2xl font-bold tracking-tight break-words">{doc.name}</h1>
        <p className="text-sm text-muted-foreground">From Uploads · {doc.chunks.length} passages</p>
      </header>
      <div className="grid gap-3">
        {doc.chunks.map((chunk) => {
          const isCited = chunk.id === chunkId
          return (
            <section
              key={chunk.id}
              ref={isCited ? cited : undefined}
              data-chunk-id={chunk.id}
              aria-current={isCited ? 'true' : undefined}
              className={cn(
                'rounded-lg border-l-[3px] px-4 py-3 leading-relaxed',
                isCited ? 'border-primary bg-primary-soft/50' : 'border-transparent text-muted-foreground',
              )}
            >
              <p className="mb-1 text-xs font-medium text-muted-foreground">
                Page {chunk.page}
                {isCited && <span className="ml-2 text-primary">Cited passage</span>}
              </p>
              {chunk.text}
            </section>
          )
        })}
      </div>
    </div>
  )
}
