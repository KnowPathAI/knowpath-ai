import { BookOpen, Files, Palette, GraduationCap, MessageSquare, Network, Settings, User } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { AppRail, type RailItem } from '@/components/shared/app-rail'
import { Icon } from '@/components/ui/icon'
import { ThemeToggle } from '@/components/shared/theme-toggle'

const items: RailItem[] = [
  { to: '/qa', label: 'Chat', icon: MessageSquare },
  { to: '/wiki', label: 'Wiki', icon: BookOpen },
  { to: '/graph', label: 'Graph', icon: Network },
  { to: '/sources', label: 'Sources', icon: Files },
  { to: '/study', label: 'Study', icon: GraduationCap },
]

export function RootLayout() {
  return (
    <div className="flex h-screen">
      <AppRail
        items={items}
        footer={
          <>
            <ThemeToggle />
            <NavLink
              to="/design"
              aria-label="Design system"
              className="rounded-xl p-2 text-muted-foreground outline-none hover:bg-selected/60 focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <Icon icon={Palette} size="lg" />
            </NavLink>
            <NavLink
              to="/settings"
              aria-label="Settings"
              className="rounded-xl p-2 text-muted-foreground outline-none hover:bg-selected/60 focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <Icon icon={Settings} size="lg" />
            </NavLink>
            <NavLink
              to="/account"
              aria-label="Account"
              className="rounded-xl bg-selected p-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <Icon icon={User} size="lg" />
            </NavLink>
          </>
        }
      />
      <main className="min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
