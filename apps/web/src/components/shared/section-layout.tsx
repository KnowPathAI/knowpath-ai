import { Outlet } from 'react-router-dom'
import { SidebarNav, type NavGroup } from '@/components/shared/sidebar-nav'
import { ResponsiveSidebar } from './responsive-sidebar'

// Sidebar + content for a feature with several screens. Items use real routes.
export function SectionLayout({ title, groups }: { title: string; groups: NavGroup[] }) {
  return (
    <div className="flex h-full flex-col xl:flex-row">
      <ResponsiveSidebar title={title}>
        <aside className="w-64 shrink-0 overflow-y-auto border-r border-border p-4">
          <p className="mb-3 px-3 text-sm font-semibold">{title}</p>
          <SidebarNav groups={groups} />
        </aside>
      </ResponsiveSidebar>
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  )
}
