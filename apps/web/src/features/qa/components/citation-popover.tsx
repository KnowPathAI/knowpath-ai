import { useRef, useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CitationChip } from '@/components/shared/citation-chip'
import type { QaDocument } from '@/mocks/qa-admin'

// Hover (or click, or focus and press Enter) a citation number to read the cited chunk in place, with the text around it faded.
export function CitationPopover({ n, doc, chunkId }: { n: number; doc: QaDocument; chunkId: string }) {
  const [open, setOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const show = (value: boolean, delay: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(value), delay)
  }
  const index = doc.chunks.findIndex((c) => c.id === chunkId)
  const cited = doc.chunks[index]
  return (
    <Popover
      open={open}
      onOpenChange={(value) => {
        clearTimeout(timer.current)
        setOpen(value)
      }}
    >
      <PopoverTrigger asChild>
        <span onMouseEnter={() => show(true, 150)} onMouseLeave={() => show(false, 200)}>
          <CitationChip n={n} />
        </span>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[34rem] max-w-[calc(100vw-2rem)] gap-4 rounded-2xl p-6"
        aria-label={`Source ${n}`}
        onMouseEnter={() => show(true, 0)}
        onMouseLeave={() => show(false, 200)}
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <p className="truncate text-base font-semibold">{doc.name}</p>
        <p
          data-testid="cited-chunk"
          aria-current="true"
          className="rounded-lg bg-primary-soft/50 px-4 py-3 text-base leading-relaxed"
        >
          {cited.text}
        </p>
      </PopoverContent>
    </Popover>
  )
}
