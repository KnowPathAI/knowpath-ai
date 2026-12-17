import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from 'cn'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/input'
import { KIND_LABEL, KIND_ORDER } from '@/lib/kinds'
import type { PageKind } from '@/types/kb'

export type WikiTreePage = { id: string; title: string; kind: PageKind }

export function WikiTree({
  pages: allPages,
  activeId,
  onSelect,
}: {
  pages: WikiTreePage[]
  activeId?: string
  onSelect: (id: string) => void
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({ concept: true, entity: true })
  const [query, setQuery] = useState('')
  const match = (title: string) => title.toLowerCase().includes(query.toLowerCase())
  return (
    <div className="flex w-64 max-w-full shrink-0 flex-col gap-3 border-r border-border bg-background p-3">
      <SearchInput placeholder="Search wiki" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="flex-1 overflow-y-auto">
        {KIND_ORDER.map((kind) => {
          const pages = allPages.filter((p) => p.kind === kind && match(p.title))
          if (pages.length === 0) return null
          const expanded = query ? true : open[kind]
          return (
            <section key={kind} className="mb-1">
              <button
                type="button"
                onClick={() => setOpen((o) => ({ ...o, [kind]: !o[kind] }))}
                className="flex w-full items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-semibold outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <Icon icon={ChevronRight} className={cn('transition-transform', expanded && 'rotate-90')} />
                <span className="flex-1 text-left">{KIND_LABEL[kind]}</span>
                <span className="text-xs font-normal text-muted-foreground">{pages.length}</span>
              </button>
              {expanded &&
                pages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelect(p.id)}
                    className={cn(
                      'block w-full truncate rounded-lg py-1.5 pr-2 pl-8 text-left text-sm text-muted-foreground outline-none hover:bg-rail hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40',
                      activeId === p.id && 'bg-selected text-foreground',
                    )}
                  >
                    {p.title}
                  </button>
                ))}
            </section>
          )
        })}
      </div>
    </div>
  )
}
