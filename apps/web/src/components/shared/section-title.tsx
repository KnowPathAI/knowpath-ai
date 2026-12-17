import * as React from 'react'
import type { LucideIcon } from 'lucide-react'
import { Icon } from '@/components/ui/icon'

export function SectionTitle({ icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
      <Icon icon={icon} /> {children}
    </h2>
  )
}
