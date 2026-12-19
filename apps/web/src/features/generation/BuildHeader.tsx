import type { ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { Icon } from '@/components/ui/icon'
import { cn } from 'cn'

// Top of a "building" screen: title, one line saying what is happening, and the big percentage. `actions` sits beside it.
export function BuildHeader({
  title,
  line,
  progress,
  spinning,
  actions,
}: {
  title: string
  line: string
  progress: number
  spinning: boolean
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[32px] leading-tight font-bold tracking-tight">{title}</h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
          <Icon icon={Loader2} className={cn('size-4', spinning && 'animate-spin')} />
          {line}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-4xl font-bold tracking-tight tabular-nums" aria-label={`${Math.round(progress)} percent`}>
          {Math.round(progress)}
          <span className="text-xl text-muted-foreground">%</span>
        </span>
        {actions}
      </div>
    </div>
  )
}
