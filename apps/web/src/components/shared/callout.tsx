import * as React from 'react'

export function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-4 rounded-lg border-l-[3px] border-primary bg-primary-soft/50 px-4 py-3 text-sm">{children}</div>
  )
}
