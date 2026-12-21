import type { ReactNode } from 'react'
import { cn } from 'cn'

export function SearchResultItem({
  title,
  snippet,
  meta,
  leading,
  selected = false,
  disabled = false,
  onSelect,
}: {
  title: string
  snippet?: string
  meta?: string
  leading?: ReactNode
  selected?: boolean
  disabled?: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'flex w-full min-w-0 items-start gap-3 rounded-xl border border-border p-3 text-left outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-50',
        selected && 'bg-selected',
      )}
    >
      {leading}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium break-words">{title}</span>
        {snippet && <span className="mt-1 line-clamp-3 block text-sm text-muted-foreground">{snippet}</span>}
        {meta && <span className="mt-1 block text-xs text-muted-foreground break-words">{meta}</span>}
      </span>
    </button>
  )
}
