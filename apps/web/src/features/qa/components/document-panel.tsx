import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Icon } from '@/components/ui/icon'
import { useMediaQuery } from '@/hooks/use-media-query'
import type { QaDocument } from '@/mocks/qa-admin'

function DocumentBody({ doc, chunkId }: { doc: QaDocument; chunkId: string }) {
  const cited = useRef<HTMLElement>(null)
  useEffect(() => {
    cited.current?.scrollIntoView?.({ block: 'center' })
  }, [chunkId, doc.id])
  return (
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
              'rounded-lg border-l-[3px] px-3 py-2 text-sm leading-relaxed',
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
  )
}

// Document next to the chat: a side column on wide screens, a dialog on narrow ones.
export function DocumentPanel({
  doc,
  chunkId,
  n,
  onClose,
}: {
  doc: QaDocument
  chunkId: string
  n: number
  onClose: () => void
}) {
  const wide = useMediaQuery('(min-width: 1280px)')
  const title = `Source [${n}] · ${doc.name}`
  if (!wide)
    return (
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent title={title} className="max-w-lg">
          <DocumentBody doc={doc} chunkId={chunkId} />
        </DialogContent>
      </Dialog>
    )
  return (
    <aside
      aria-label="Source document"
      className="flex w-[26rem] max-w-full shrink-0 flex-col border-l border-border bg-surface"
    >
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <h2 className="truncate text-sm font-semibold">{title}</h2>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close">
          <Icon icon={X} />
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <DocumentBody doc={doc} chunkId={chunkId} />
      </div>
    </aside>
  )
}
