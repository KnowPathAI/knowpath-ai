import * as React from 'react'

export function ActivityFeed({ items }: { items: Array<{ id: string; text: React.ReactNode; time: string }> }) {
  return (
    <ul className="grid gap-4">
      {items.map((i) => (
        <li key={i.id} className="flex gap-3 text-sm">
          <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
          <span className="flex-1">{i.text}</span>
          <span className="shrink-0 text-xs text-muted-foreground">{i.time}</span>
        </li>
      ))}
    </ul>
  )
}
