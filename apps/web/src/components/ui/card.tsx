import * as React from 'react'
import { cn } from 'cn'

export function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn('rounded-xl border border-border bg-background p-4 transition-all hover:shadow-card', className)}
      {...props}
    />
  )
}
