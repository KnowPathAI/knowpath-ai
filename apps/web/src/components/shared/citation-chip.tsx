import { cn } from 'cn'

export function CitationChip({ n, active, onClick }: { n: number; active?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Source ${n}`}
      className={cn(
        'mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-soft px-1.5 align-text-top text-xs font-semibold text-primary outline-none transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring/40',
        active && 'bg-primary text-primary-foreground',
      )}
    >
      {n}
    </button>
  )
}
