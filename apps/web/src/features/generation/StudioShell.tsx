import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { cn } from 'cn'
import { StudioBarSlot } from './studio-bar-context'

const tab = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-rail',
    isActive ? 'bg-selected font-medium' : 'text-muted-foreground',
  )

// Studio frame: no side column. A fixed top bar holds the Slides/Video tabs and the page's own actions
// (a page adds them with <StudioBar>); only the content below the bar scrolls.
export function StudioShell() {
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  return (
    <StudioBarSlot.Provider value={slot}>
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex h-12 shrink-0 items-center gap-4 border-b border-border bg-background px-4">
          <nav aria-label="Studio" className="flex items-center gap-1">
            <NavLink to="/studio" end className={tab}>
              Slides
            </NavLink>
            <NavLink to="/studio/video" className={tab}>
              Video
            </NavLink>
          </nav>
          <div ref={setSlot} className="flex min-w-0 flex-1 items-center justify-between gap-3" />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </StudioBarSlot.Provider>
  )
}
