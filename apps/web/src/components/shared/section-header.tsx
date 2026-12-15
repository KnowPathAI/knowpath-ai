import { type ReactNode } from 'react'
export function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h2 className="!text-xl">{title}</h2>
      {action}
    </div>
  )
}
