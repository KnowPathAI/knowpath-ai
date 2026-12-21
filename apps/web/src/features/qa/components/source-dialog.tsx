import { useEffect, useRef } from 'react'
import { cn } from 'cn'
import { Dialog, DialogContent } from '@/components/ui/dialog'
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

// Whole document with the cited chunk highlighted. Opened from "View source" in the citation popover.
export function SourceDialog({ doc, chunkId, onClose }: { doc: QaDocument; chunkId: string; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent title={doc.name} className="max-w-xl">
        <div className="max-h-[60dvh] overflow-y-auto pr-1">
          <DocumentBody doc={doc} chunkId={chunkId} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
