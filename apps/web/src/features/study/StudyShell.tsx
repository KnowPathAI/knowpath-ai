import { Outlet, useMatch, useSearchParams } from 'react-router-dom'
import { Home, Route } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ResponsiveSidebar } from '@/components/shared/responsive-sidebar'
import { SidebarNav, type NavGroup } from '@/components/shared/sidebar-nav'
import { EmptyState } from '@/components/shared/empty-state'

const GROUPS: NavGroup[] = [
  {
    items: [
      { to: '/study', label: 'Home', icon: Home, end: true },
      { to: '/study/paths', label: 'Learning paths', icon: Route },
    ],
  },
]

// Section menu on the left (hidden while studying). Also owns the ?state=loading|empty|error preview.
export function StudyShell() {
  const [params, setParams] = useSearchParams()
  const state = params.get('state')
  const focus = useMatch('/study/paths/:pathId/learn') !== null && params.has('mode')
  return (
    <div className="flex h-full min-h-0 flex-col xl:flex-row">
      {!focus && (
        <ResponsiveSidebar title="Study">
          <aside className="w-60 shrink-0 overflow-y-auto border-r border-border p-4">
            <p className="mb-3 px-3 text-sm font-semibold">Study</p>
            <SidebarNav groups={GROUPS} />
          </aside>
        </ResponsiveSidebar>
      )}
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        {state === 'loading' ? (
          <div
            role="status"
            aria-label="Loading study content"
            className="mx-auto grid max-w-[1100px] gap-4 p-4 sm:p-8"
          >
            <Skeleton className="h-32" />
            <Skeleton className="h-64" />
          </div>
        ) : state === 'empty' ? (
          <div className="mx-auto max-w-[1100px] p-4 sm:p-8">
            <EmptyState title="Nothing to study yet" description="Add wiki content to begin learning." />
          </div>
        ) : state === 'error' ? (
          <div className="mx-auto grid max-w-[1100px] gap-4 p-4 sm:p-8">
            <Alert tone="danger" title="Could not load study content">
              Try loading this page again.
            </Alert>
            <Button
              variant="outline"
              className="w-fit"
              onClick={() =>
                setParams((current) => {
                  const next = new URLSearchParams(current)
                  next.delete('state')
                  return next
                })
              }
            >
              Try again
            </Button>
          </div>
        ) : (
          <Outlet />
        )}
      </div>
    </div>
  )
}
