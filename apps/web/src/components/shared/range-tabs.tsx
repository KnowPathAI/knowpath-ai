import { cn } from 'cn'

export function RangeTabs({
  value,
  onChange,
  options,
}: {
  value: string
  onChange: (v: string) => void
  options: string[]
}) {
  return (
    <div role="tablist" className="inline-flex rounded-lg bg-rail p-1">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="tab"
          aria-selected={o === value}
          onClick={() => onChange(o)}
          className={cn(
            'rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
            o === value && 'bg-background text-foreground shadow-card',
          )}
        >
          {o}
        </button>
      ))}
    </div>
  )
}
