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
        <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-border bg-background px-4 py-1.5">
          <nav aria-label="Studio" className="flex items-center gap-1">
            <NavLink to="/studio" end className={tab}>
              Slides
            </NavLink>
            <NavLink to="/studio/video" className={tab}>
              Video
            </NavLink>
          </nav>
          {/* Own row below md so the page actions never leave the screen; beside the tabs from md up, where the labels fit. */}
          <div
            ref={setSlot}
            className="flex min-w-0 basis-full items-center justify-between gap-3 md:flex-1 md:basis-0"
          />
        </div>
        <div data-studio-scroll className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </StudioBarSlot.Provider>
  )
}
