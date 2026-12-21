import { useEffect, useRef, useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CitationChip } from '@/components/shared/citation-chip'
import type { QaDocument } from '@/mocks/qa-admin'

// Hover (or click, or focus and press Enter) a citation number to read the cited chunk in place.
export function CitationPopover({ n, doc, chunkId }: { n: number; doc: QaDocument; chunkId: string }) {
  const [open, setOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const show = (value: boolean, delay: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(value), delay)
  }
  const index = doc.chunks.findIndex((c) => c.id === chunkId)
  const cited = doc.chunks[index]
  if (!cited) return <CitationChip n={n} />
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
        className="w-[26rem] gap-3 rounded-2xl p-4"
        aria-label={`Source ${n}`}
        onMouseEnter={() => show(true, 0)}
        onMouseLeave={() => show(false, 200)}
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <p className="truncate text-sm font-semibold">{doc.name}</p>
        <p data-testid="cited-chunk" className="rounded-lg bg-primary-soft/50 px-3 py-2 text-sm leading-relaxed">
          {cited.text}
        </p>
      </PopoverContent>
    </Popover>
  )
}
