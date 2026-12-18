import * as React from 'react'
import { cn } from 'cn'

export function ListRow({
  leading,
  title,
  description,
  trailing,
  selected,
  className,
  ...props
}: Omit<React.ComponentProps<'button'>, 'title'> & {
  leading?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  trailing?: React.ReactNode
  selected?: boolean
}) {
  return (
    <div
      data-slot="list-row"
      data-selected={selected || undefined}
      className={cn(
        'flex w-full items-center gap-2 rounded-xl pr-3 transition-colors hover:bg-rail data-[selected]:bg-selected',
        className,
      )}
    >
      <button
        type="button"
        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl py-2.5 pl-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        {...props}
      >
        {leading}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{title}</span>
          {description && <span className="block truncate text-xs text-muted-foreground">{description}</span>}
        </span>
      </button>
      {trailing}
    </div>
  )
}
