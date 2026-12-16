import * as React from 'react'
import { cn } from 'cn'

export function WikiLink({
  children,
  onClick,
  missing,
}: {
  children: React.ReactNode
  onClick?: () => void
  missing?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-sm text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/40',
        missing && 'underline decoration-dashed',
      )}
    >
      {children}
    </button>
  )
}
