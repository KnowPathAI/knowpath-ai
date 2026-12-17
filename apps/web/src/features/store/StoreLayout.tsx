import { Blocks, Puzzle, Sparkles, Waypoints } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { SearchInput } from '@/components/ui/input'
import { SidebarNav } from '@/components/shared/sidebar-nav'
import { installedPlugins } from '@/mocks/kb'
import { cn } from 'cn'
import { ResponsiveSidebar } from '@/components/shared/responsive-sidebar'

export function StoreLayout() {
  return (
    <div className="flex h-full flex-col xl:flex-row">
      <ResponsiveSidebar title="Store">
        <aside className="flex w-72 shrink-0 flex-col gap-5 overflow-y-auto border-r border-border p-4">
          <div>
            <p className="px-3 pb-2 text-sm font-medium text-muted-foreground">Store</p>
            <SidebarNav
              groups={[
                {
                  items: [
                    { to: '/store/plugins', label: 'Plugins', icon: Blocks },
                    { to: '/store/mcps', label: 'MCPs', icon: Waypoints },
                    { to: '/store/skills', label: 'Skills', icon: Sparkles },
                  ],
                },
              ]}
            />
          </div>
          <div className="border-t border-border pt-4">
            <p className="px-3 pb-2 text-sm font-medium text-muted-foreground">Installed</p>
            <SearchInput placeholder="Search…" />
            <p className="mt-4 flex items-center gap-2 px-3 text-sm text-muted-foreground">
              <Puzzle className="size-4" /> Plugins ({installedPlugins.length})
            </p>
            <ul className="mt-1">
              {installedPlugins.map((p) => (
                <li
                  key={p.name}
                  className="flex items-center justify-between rounded-lg px-3 py-2 pl-9 text-sm hover:bg-rail"
                >
                  {p.name}
                  <span className={cn('size-2 rounded-full', p.on ? 'bg-success' : 'bg-muted-foreground/50')} />
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </ResponsiveSidebar>
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  )
}
