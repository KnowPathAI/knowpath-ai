import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from 'cn'
import { Icon } from '@/components/ui/icon'

export type RailItem = { to: string; label: string; icon: LucideIcon }

export function AppRail({ items, footer }: { items: RailItem[]; footer?: React.ReactNode }) {
  return (
    <nav aria-label="Main navigation" className="flex w-[72px] shrink-0 flex-col items-center gap-1 bg-rail py-3">
      <NavLink
        to="/"
        aria-label="All pages"
        className="mb-2 flex size-10 items-center justify-center rounded-xl bg-ink text-sm font-bold text-ink-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        K
      </NavLink>
      {items.map(({ to, label, icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cn(
              'flex w-14 flex-col items-center gap-1 rounded-xl py-2 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-selected/60 focus-visible:ring-2 focus-visible:ring-ring/40',
              isActive && 'bg-selected text-foreground',
            )
          }
        >
          <Icon icon={icon} size="lg" />
          {label}
        </NavLink>
      ))}
      <div className="mt-auto flex flex-col items-center gap-2">{footer}</div>
    </nav>
  )
}
