import * as React from 'react'
import { cn } from 'cn'

export function Table({ className, ...props }: React.ComponentProps<'table'>) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table data-slot="table" className={cn('w-full text-sm', className)} {...props} />
    </div>
  )
}

export function THead(props: React.ComponentProps<'thead'>) {
  return <thead className="bg-surface text-left text-xs font-medium text-muted-foreground" {...props} />
}

export function TR({ className, ...props }: React.ComponentProps<'tr'>) {
  return <tr className={cn('border-b border-border last:border-0 hover:bg-surface', className)} {...props} />
}

export function TH({ className, ...props }: React.ComponentProps<'th'>) {
  return <th className={cn('px-4 py-3 font-medium', className)} {...props} />
}

export function TD({ className, ...props }: React.ComponentProps<'td'>) {
  return <td className={cn('px-4 py-3', className)} {...props} />
}
