import * as React from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'

export function SidePanel({
  title,
  onClose,
  children,
}: {
  title: string
  onClose?: () => void
  children: React.ReactNode
}) {
  return (
    <aside className="flex w-80 shrink-0 flex-col border-l border-border bg-surface">
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <h2 className="truncate text-sm font-semibold">{title}</h2>
        {onClose && (
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close">
            <Icon icon={X} />
          </Button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">{children}</div>
    </aside>
  )
}
