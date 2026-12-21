import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'

export function UnsavedChangesDialog({
  open,
  onOpenChange,
  onDiscard,
  onSave,
  pending = false,
  error,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onDiscard: () => void
  onSave?: () => void | Promise<void>
  pending?: boolean
  error?: string
}) {
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<string>()
  const busy = saving || pending
  const change = (next: boolean) => {
    if (!busy) {
      setFailure(undefined)
      onOpenChange(next)
    }
  }
  const save = async () => {
    setSaving(true)
    setFailure(undefined)
    try {
      await onSave?.()
      onOpenChange(false)
    } catch {
      setFailure('Changes could not be saved. Please try again.')
    } finally {
      setSaving(false)
    }
  }
  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent
        title="Unsaved changes"
        description="Save your changes before leaving, or discard them to continue."
        closeDisabled={busy}
      >
        {(error || failure) && (
          <p role="alert" className="mb-3 text-sm text-danger">
            {error || failure}
          </p>
        )}
        <div aria-busy={busy} className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" disabled={busy} onClick={() => change(false)}>
            Keep editing
          </Button>
          <Button
            type="button"
            variant="danger"
            disabled={busy}
            onClick={() => {
              onDiscard()
              onOpenChange(false)
            }}
          >
            Discard changes
          </Button>
          {onSave && (
            <Button
              type="button"
              disabled={busy}
              onClick={() => {
                void save()
              }}
            >
              {busy ? 'Saving…' : 'Save changes'}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
