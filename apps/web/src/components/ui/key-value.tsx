import * as React from 'react'
import { cn } from 'cn'

export function KeyValue({
  label,
  children,
  className,
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('grid grid-cols-1 items-center gap-1 py-2 text-sm sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-3', className)}>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  )
}
