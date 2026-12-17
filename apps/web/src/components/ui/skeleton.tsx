import * as React from 'react'
import { cn } from 'cn'

export function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('animate-pulse rounded-lg bg-rail', className)} {...props} />
}
