import { cn } from 'cn'
import type { LucideIcon } from 'lucide-react'
import { Icon } from '@/components/ui/icon'
import type { PathKind } from '@/mocks/study'
import { COVER } from './path-cover'

// Cover art built from tokens only: a type colour, soft shapes and one icon.
export function PathCover({
  kind,
  icon,
  className,
  children,
}: {
  kind: PathKind
  icon?: LucideIcon
  className?: string
  children?: React.ReactNode
}) {
  const cover = COVER[kind]
  return (
    <div className={cn('relative isolate overflow-hidden text-white', cover.bg, className)}>
      <span aria-hidden className="absolute -top-8 -right-6 -z-10 size-32 rounded-full bg-background/20" />
      <span aria-hidden className="absolute right-10 -bottom-10 -z-10 size-24 rounded-3xl bg-background/15" />
      <span
        aria-hidden
        className="absolute bottom-4 left-1/3 -z-10 h-10 w-20 rotate-[-8deg] rounded-xl bg-background/15"
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-background/25">
          <Icon icon={icon ?? cover.icon} size="lg" />
        </span>
      </div>
      {children}
    </div>
  )
}
