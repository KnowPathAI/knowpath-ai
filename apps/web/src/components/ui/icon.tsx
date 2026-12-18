import type { LucideIcon } from 'lucide-react'
import { cn } from 'cn'

const SIZES = { sm: 16, md: 20, lg: 24 } as const

export type IconSize = keyof typeof SIZES

export function Icon({
  icon: Glyph,
  size = 'sm',
  className,
}: {
  icon: LucideIcon
  size?: IconSize
  className?: string
}) {
  return <Glyph size={SIZES[size]} strokeWidth={1.75} aria-hidden className={cn('shrink-0', className)} />
}
