import { type ReactNode } from 'react'
export function SplitPane({ children, panel }: { children: ReactNode; panel?: ReactNode }) {
  return (
    <div className={panel ? 'split' : 'min-w-0'}>
      <div className="min-w-0">{children}</div>
      {panel}
    </div>
  )
}
