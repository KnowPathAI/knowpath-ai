import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tile } from '@/components/ui/tile'

import type { PageKind } from '@/types/kb'

type Kind = PageKind | 'other'

export function CatalogCard({
  icon,
  kind,
  name,
  description,
  installed,
  onToggle,
}: {
  icon: LucideIcon
  kind: Kind
  name: string
  description: string
  installed?: boolean
  onToggle?: () => void
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-4 rounded-xl border border-border bg-background p-4 transition-shadow hover:shadow-card">
      <Tile icon={icon} kind={kind} size="lg" className="size-12 rounded-xl" />
      <div className="min-w-0 flex-1 basis-24">
        <p className="font-semibold">{name}</p>
        <p className="line-clamp-2 text-sm text-muted-foreground">{description}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onToggle}>
        {installed ? 'Installed' : 'Install'}
      </Button>
    </div>
  )
}
