import type { ReactNode } from 'react'
import { cn } from 'cn'
import { cq } from './slide-units'

// Layout pieces for SlideCanvas. All sizes use container units (cqw), so a slide looks the same in a thumbnail, a card and the full viewer.
// Editorial style: light large type, lots of white space, no boxes, one accent colour.

export function Title({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <h3
      className={cn('leading-[1.1] font-light tracking-tight', light && 'text-ink-foreground')}
      style={{ fontSize: cq(5) }}
    >
      {children}
    </h3>
  )
}
export function Lines({ items, light }: { items: string[]; light?: boolean }) {
  return (
    <ul>
      {items.map((t) => (
        <li
          key={t}
          className={cn(
            'border-t leading-snug',
            light ? 'border-ink-foreground/20 text-ink-foreground/90' : 'border-foreground/15 text-foreground',
          )}
          style={{ fontSize: cq(2.1), padding: `${cq(1.3)} 0` }}
        >
          {t}
        </li>
      ))}
    </ul>
  )
}
// Right half of a split slide: a quiet full-height panel that carries the picture.
export function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full items-center justify-center bg-rail" style={{ padding: cq(4) }}>
      <div className="size-full">{children}</div>
    </div>
  )
}
export function Split({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="grid h-full grid-cols-[1.15fr_1fr]">
      <div className="flex flex-col justify-center" style={{ padding: `${cq(3)} ${cq(4)}`, gap: cq(3) }}>
        {left}
      </div>
      <Panel>{right}</Panel>
    </div>
  )
}
export function Stack({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex h-full flex-col justify-center"
      style={{ padding: `${cq(3)} ${cq(4.5)} ${cq(5.5)}`, gap: cq(2.8) }}
    >
      {children}
    </div>
  )
}
