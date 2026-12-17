import type { LucideIcon } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Icon } from './icon'

const tileVariants = cva('flex shrink-0 items-center justify-center rounded-lg text-white', {
  variants: {
    kind: {
      entity: 'bg-type-entity',
      concept: 'bg-type-concept',
      source: 'bg-type-source',
      query: 'bg-type-query',
      overview: 'bg-type-overview',
      other: 'bg-type-other',
    },
    size: { md: 'size-8', lg: 'size-10' },
  },
  defaultVariants: { kind: 'entity', size: 'md' },
})

export function Tile({
  icon,
  kind,
  size,
  className,
}: VariantProps<typeof tileVariants> & { icon: LucideIcon; className?: string }) {
  return (
    <span data-slot="tile" className={cn(tileVariants({ kind, size }), className)}>
      <Icon icon={icon} />
    </span>
  )
}
