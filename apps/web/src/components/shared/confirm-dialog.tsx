import { useState, type ReactNode } from 'react'
import { AlertDialog } from 'radix-ui'
import { Button } from '@/components/ui/button'

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  pending = false,
  error,
  onConfirm,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  pending?: boolean
  error?: string
  onConfirm: () => void | Promise<void>
  children?: ReactNode
}) {
  const [working, setWorking] = useState(false)
  const [failure, setFailure] = useState<string>()
  const busy = pending || working
  const change = (next: boolean) => {
    if (!busy) {
      setFailure(undefined)
      onOpenChange(next)
    }
  }
  const confirm = async () => {
    setWorking(true)
    setFailure(undefined)
    try {
      await onConfirm()
      onOpenChange(false)
    } catch {
      setFailure('The action could not be completed. Please try again.')
    } finally {
      setWorking(false)
    }
  }
  return (
    <AlertDialog.Root open={open} onOpenChange={change}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-ink/40" />
        <AlertDialog.Content
          aria-busy={busy}
          className="fixed top-1/2 left-1/2 z-50 max-h-[85dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-background p-6 shadow-overlay"
        >
          <AlertDialog.Title className="text-lg font-semibold break-words">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-muted-foreground">
            {description}
          </AlertDialog.Description>
          {children && <div className="mt-4">{children}</div>}
          {(error || failure) && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {error || failure}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button type="button" variant="outline" disabled={busy}>
                {cancelLabel}
              </Button>
            </AlertDialog.Cancel>
            <Button
              type="button"
              variant={destructive ? 'danger' : 'primary'}
              disabled={busy}
              onClick={() => {
                void confirm()
              }}
            >
              {busy ? 'Working…' : confirmLabel}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
