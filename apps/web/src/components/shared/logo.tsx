import { cn } from 'cn'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2 text-lg font-bold tracking-tight', className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-ink text-sm text-ink-foreground">K</span>
      <span>
        Know<span className="text-primary">Path</span>
      </span>
    </span>
  )
}
