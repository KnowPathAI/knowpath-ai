import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from 'cn'
import { Icon } from '@/components/ui/icon'

export type NavGroup = { title?: string; items: Array<{ to: string; label: string; icon: LucideIcon; end?: boolean }> }

const base =
  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium outline-none transition-colors hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40'

// Pass onNavigate + activeTo for a controlled (non-routing) nav, e.g. in demos.
export function SidebarNav({
  groups,
  className,
  activeTo,
  onNavigate,
}: {
  groups: NavGroup[]
  className?: string
  activeTo?: string
  onNavigate?: (to: string) => void
}) {
  return (
    <nav className={cn('grid content-start gap-5', className)}>
      {groups.map((g, i) => (
        <div key={i} className="grid gap-1">
          {g.title && <p className="px-3 pb-1 text-xs font-medium text-muted-foreground">{g.title}</p>}
          {g.items.map((it) =>
            onNavigate ? (
              <button
                key={it.to}
                type="button"
                onClick={() => onNavigate(it.to)}
                className={cn(base, activeTo === it.to && 'bg-selected')}
              >
                <Icon icon={it.icon} /> {it.label}
              </button>
            ) : (
              <NavLink
                key={it.to}
                to={it.to}
                end={it.end}
                className={({ isActive }) => cn(base, isActive && 'bg-selected')}
              >
                <Icon icon={it.icon} /> {it.label}
              </NavLink>
            ),
          )}
        </div>
      ))}
    </nav>
  )
}
