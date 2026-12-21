import { useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { UsageMeter } from '@/components/shared/usage-meter'
import type { DemoState } from '@/lib/demo-state'
import { userQuotas, workspaceQuotas, type QuotaRow } from '@/mocks/qa-admin'

function EditLimitDialog({
  row,
  onClose,
  onSave,
}: {
  row: QuotaRow
  onClose: () => void
  onSave: (limit: number | null) => void
}) {
  const [value, setValue] = useState(row.limit === null ? '' : String(row.limit))
  const [error, setError] = useState<string>()
  const submit = () => {
    if (value.trim() === '') return onSave(null)
    const number = Number(value)
    if (!Number.isInteger(number) || number < 0)
      return setError('Enter a whole number of tokens, or leave empty for unlimited')
    onSave(number)
  }
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent title={`Token limit for ${row.name}`} description="Questions stop when the limit is reached.">
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <Field label="Token limit" hint="Leave empty for unlimited." error={error}>
            <Input inputMode="numeric" value={value} onChange={(event) => setValue(event.target.value)} />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save limit</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function Group({ title, rows, onEdit }: { title: string; rows: QuotaRow[]; onEdit: (row: QuotaRow) => void }) {
  return (
    <section aria-label={title} className="grid gap-3">
      <h3 className="text-lg font-semibold">{title}</h3>
      {rows.map((row) => (
        <div key={row.id} className="grid gap-2 rounded-xl border border-border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-medium break-words">{row.name}</p>
              <p className="text-xs break-all text-muted-foreground">{row.detail}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => onEdit(row)} aria-label={`Edit limit for ${row.name}`}>
              Edit limit
            </Button>
          </div>
          <UsageMeter label="Tokens this month" used={row.used} limit={row.limit} unit="tokens" />
        </div>
      ))}
    </section>
  )
}

export function QuotaPanel({ demo, onRetry }: { demo: DemoState; onRetry: () => void }) {
  const [workspaces, setWorkspaces] = useState(workspaceQuotas)
  const [users, setUsers] = useState(userQuotas)
  const [editing, setEditing] = useState<{ row: QuotaRow; group: 'workspace' | 'user' }>()

  if (demo === 'loading')
    return (
      <div role="status" aria-label="Loading quota" className="grid gap-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    )
  if (demo === 'error')
    return (
      <Alert tone="danger" title="Could not load quota">
        Usage numbers are not available right now.
        <Button variant="outline" size="sm" className="mt-2 block" onClick={onRetry}>
          Try again
        </Button>
      </Alert>
    )
  if (demo === 'empty')
    return <EmptyState title="No usage yet" description="Quota appears here once learners start asking questions." />

  const update = (limit: number | null) => {
    if (!editing) return
    const apply = (all: QuotaRow[]) => all.map((r) => (r.id === editing.row.id ? { ...r, limit } : r))
    if (editing.group === 'workspace') setWorkspaces(apply)
    else setUsers(apply)
    setEditing(undefined)
  }

  return (
    <div className="grid gap-8">
      <Group title="Workspaces" rows={workspaces} onEdit={(row) => setEditing({ row, group: 'workspace' })} />
      <Group title="Learners" rows={users} onEdit={(row) => setEditing({ row, group: 'user' })} />
      {editing && (
        <EditLimitDialog key={editing.row.id} row={editing.row} onClose={() => setEditing(undefined)} onSave={update} />
      )}
    </div>
  )
}
