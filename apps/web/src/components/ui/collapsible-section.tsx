import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from 'cn'
import { Icon } from './icon'

export function CollapsibleSection({
  title,
  badge,
  defaultOpen = true,
  children,
}: {
  title: string
  badge?: React.ReactNode
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 rounded-lg py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <Icon icon={ChevronDown} className={cn('transition-transform', !open && '-rotate-90')} />
        <span className="text-base font-semibold">{title}</span>
        {badge}
      </button>
      {open && <div className="grid gap-4 pt-2 pl-6">{children}</div>}
    </section>
  )
}
