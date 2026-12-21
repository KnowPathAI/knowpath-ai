import {
  BookOpen,
  Clapperboard,
  Files,
  GraduationCap,
  MessageSquare,
  Network,
  Palette,
  Plug,
  Settings,
  ShieldCheck,
  User,
} from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { AppRail, type RailItem } from '@/components/shared/app-rail'
import { Icon } from '@/components/ui/icon'
import { ThemeToggle } from '@/components/shared/theme-toggle'
import { WorkspaceTopbar } from '@/components/shared/workspace-topbar'
import { useState } from 'react'

const items: RailItem[] = [
  { to: '/qa', label: 'Chat', icon: MessageSquare },
  { to: '/wiki', label: 'Wiki', icon: BookOpen },
  { to: '/graph', label: 'Graph', icon: Network },
  { to: '/sources', label: 'Sources', icon: Files },
  { to: '/study', label: 'Study', icon: GraduationCap },
  { to: '/studio', label: 'Studio', icon: Clapperboard },
  { to: '/mcp', label: 'MCP', icon: Plug },
  { to: '/admin', label: 'Admin', icon: ShieldCheck },
]

export function RootLayout() {
  const [workspace, setWorkspace] = useState('personal')
  return (
    <div className="flex h-dvh">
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
      <div className="flex min-w-0 flex-1 flex-col">
        <WorkspaceTopbar value={workspace} onChange={setWorkspace} />
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
