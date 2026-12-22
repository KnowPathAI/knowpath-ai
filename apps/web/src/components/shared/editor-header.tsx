import * as React from 'react'
import { Star } from 'lucide-react'
import { cn } from 'cn'
import { Icon } from '@/components/ui/icon'

export function EditorHeader({
  title,
  status,
  starred,
  onStar,
  actions,
  navigation,
}: {
  title: string
  status?: string
  starred?: boolean
  onStar?: () => void
  navigation?: React.ReactNode
  actions?: React.ReactNode
}) {
  return (
    <header className="flex min-h-[72px] shrink-0 flex-wrap items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-6">
      <div className="min-w-0 max-w-full">
        {navigation}
        <div className="flex items-center gap-2">
          {!navigation && <h1 className="text-lg font-semibold [overflow-wrap:anywhere]">{title}</h1>}
          {onStar && (
            <button
              type="button"
              onClick={onStar}
              aria-label="Star"
              aria-pressed={starred}
              className="rounded-md p-1 text-muted-foreground outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <Icon icon={Star} className={cn(starred && 'fill-warning text-warning')} />
            </button>
          )}
        </div>
        {status && (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-muted-foreground/60" /> {status}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">{actions}</div>
    </header>
  )
}
