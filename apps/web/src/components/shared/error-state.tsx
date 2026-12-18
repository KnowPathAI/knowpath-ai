import * as React from 'react'
import { cn } from 'cn'

// Plain on purpose: white page, icon, title, one sentence, buttons. Same shape as EmptyState.
export function ErrorState({
  code,
  title,
  text,
  icon,
  actions,
  compact,
}: {
  code: string
  title: string
  text: string
  icon: React.ReactNode
  actions?: React.ReactNode
  compact?: boolean
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-6 text-center',
        compact ? 'gap-2 py-12' : 'min-h-screen gap-3',
      )}
    >
      <span className="text-muted-foreground">{icon}</span>
      <p className="text-sm font-medium text-muted-foreground">{code}</p>
      <h1 className={cn('font-semibold tracking-tight', compact ? 'text-lg' : 'text-3xl')}>{title}</h1>
      <p className="max-w-md text-sm text-muted-foreground">{text}</p>
      {actions && <div className="mt-3 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  )
}
