import {
  AlertCircle,
  Blocks,
  Compass,
  LayoutDashboard,
  Network,
  ListChecks,
  MousePointerClick,
  Palette,
  Table2,
  Workflow,
} from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { SidebarNav } from '@/components/shared/sidebar-nav'
import { ResponsiveSidebar } from '@/components/shared/responsive-sidebar'

const GROUPS = [
  {
    title: 'Basics',
    items: [
      { to: '/design/colors', label: 'Colors', icon: Palette },
      { to: '/design/input', label: 'Buttons & forms', icon: MousePointerClick },
      { to: '/design/navigation', label: 'Navigation', icon: Compass },
      { to: '/design/display', label: 'Data display', icon: Table2 },
      { to: '/design/feedback', label: 'Feedback', icon: AlertCircle },
    ],
  },
  {
    title: 'Composed',
    items: [
      { to: '/design/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/design/graph', label: 'Graph', icon: Network },
      { to: '/design/kpa', label: 'KPA components', icon: Blocks },
      { to: '/design/patterns', label: 'Form patterns', icon: Workflow },
      { to: '/design/collections', label: 'Collections', icon: Table2 },
      { to: '/design/files', label: 'Files & jobs', icon: Blocks },
      { to: '/design/workflows', label: 'Actions & forms', icon: Workflow },
    ],
  },
]

export function DesignLayout() {
  return (
    <div className="flex h-full flex-col xl:flex-row">
      <ResponsiveSidebar title="UI kit">
        <aside className="w-64 shrink-0 overflow-y-auto border-r border-border p-4">
          <p className="mb-3 flex items-center gap-2 px-3 text-sm font-semibold">
            <ListChecks className="size-4" /> UI kit
          </p>
          <SidebarNav groups={GROUPS} />
        </aside>
      </ResponsiveSidebar>
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  )
}
