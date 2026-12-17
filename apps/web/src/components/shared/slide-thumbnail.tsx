import { cn } from 'cn'

// Small selectable slide in the deck list.
export function SlideThumbnail({
  index,
  title,
  selected = false,
  onSelect,
}: {
  index: number
  title: string
  selected?: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected || undefined}
      aria-label={`Slide ${index}: ${title}`}
      className={cn(
        'flex w-full min-w-0 flex-col gap-1.5 rounded-xl p-2 text-left outline-none transition-colors hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40',
        selected && 'bg-selected',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'relative block aspect-video w-full overflow-hidden rounded-lg border bg-background p-2',
          selected ? 'border-primary' : 'border-border',
        )}
      >
        <span className="block h-1.5 w-2/3 rounded-full bg-foreground/80" />
        <span className="mt-1.5 block h-1 w-full rounded-full bg-border" />
        <span className="mt-1 block h-1 w-5/6 rounded-full bg-border" />
        <span className="mt-1 block h-1 w-2/3 rounded-full bg-border" />
        <span className="absolute inset-y-0 left-0 w-0.5 bg-primary" />
      </span>
      <span className="flex items-baseline gap-1.5 text-xs">
        <span className="font-semibold">{index}</span>
        <span className="truncate text-muted-foreground">{title}</span>
      </span>
    </button>
  )
}
