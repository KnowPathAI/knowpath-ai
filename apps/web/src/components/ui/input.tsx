import * as React from 'react'
import { Search } from 'lucide-react'
import { cn } from 'cn'
import { Icon } from './icon'
import { useFieldControl } from '@/lib/field-context'

export function Input({ className, type = 'text', ...props }: React.ComponentProps<'input'>) {
  const control = useFieldControl(props)
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'h-10 w-full max-w-full min-w-0 rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20 disabled:opacity-50 aria-invalid:border-danger',
        className,
      )}
      {...props}
      {...control}
    />
  )
}

export function SearchInput({ className, ...props }: React.ComponentProps<'input'>) {
  return (
    <label
      className={cn(
        'flex h-10 items-center gap-2 rounded-xl bg-rail px-3 text-muted-foreground focus-within:ring-2 focus-within:ring-ring/30',
        className,
      )}
    >
      <Icon icon={Search} />
      <input
        type="search"
        data-slot="search-input"
        className="w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        {...props}
      />
    </label>
  )
}

export function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  const control = useFieldControl(props)
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'min-h-20 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20',
        className,
      )}
      {...props}
      {...control}
    />
  )
}
