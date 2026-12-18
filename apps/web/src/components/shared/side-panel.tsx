import * as React from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useMediaQuery } from '@/hooks/use-media-query'

export function SidePanel({
  title,
  onClose,
  children,
  actions,
}: {
  title: string
  onClose?: () => void
  children: React.ReactNode
  actions?: React.ReactNode
}) {
  const desktop = useMediaQuery('(min-width: 1280px)')
  if (!desktop && onClose) {
    return (
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) onClose()
        }}
      >
        <DialogContent title={title} className="max-h-[85dvh] overflow-y-auto">
          {children}
          {actions && <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">{actions}</div>}
        </DialogContent>
      </Dialog>
    )
  }
  return (
    <aside className="flex w-80 max-w-full shrink-0 flex-col border-l border-border bg-surface">
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <h2 className="truncate text-sm font-semibold">{title}</h2>
        {onClose && (
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close">
            <Icon icon={X} />
          </Button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">{children}</div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2 border-t border-border p-4">{actions}</div>}
    </aside>
  )
}
