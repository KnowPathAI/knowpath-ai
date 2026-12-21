import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CitationChip } from '@/components/shared/citation-chip'
import type { QaDocument } from '@/mocks/qa-admin'

// Click a citation number to read the cited chunk in place, with the text around it faded.
export function CitationPopover({
  n,
  doc,
  chunkId,
  onViewSource,
}: {
  n: number
  doc: QaDocument
  chunkId: string
  onViewSource: () => void
}) {
  const index = doc.chunks.findIndex((c) => c.id === chunkId)
  const before = doc.chunks[index - 1]
  const cited = doc.chunks[index]
  const after = doc.chunks[index + 1]
  return (
    <Popover>
      <PopoverTrigger asChild>
        <span>
          <CitationChip n={n} />
        </span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[26rem] gap-3 rounded-2xl p-4" aria-label={`Source ${n}`}>
        <p className="truncate text-sm font-semibold">{doc.name}</p>
        <div className="grid max-h-56 gap-2 overflow-y-auto text-sm leading-relaxed">
          {before && <p className="text-muted-foreground/60">{before.text}</p>}
          <p data-testid="cited-chunk" aria-current="true" className="rounded-lg bg-primary-soft/50 px-2 py-1.5">
            <span className="mb-0.5 block text-xs font-medium text-primary">Page {cited.page}</span>
            {cited.text}
          </p>
          {after && <p className="text-muted-foreground/60">{after.text}</p>}
        </div>
        <div className="flex justify-end">
          <Button variant="link" size="sm" onClick={onViewSource}>
            View source
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
