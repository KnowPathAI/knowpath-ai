import { useState, type Dispatch, type SetStateAction } from 'react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Table, TD, TH, THead, TR } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { KpiCard } from '@/components/shared/kpi-card'
import type { DemoState } from '@/lib/demo-state'
import type { QuotaRow } from '@/mocks/qa-admin'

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

const compact = (n: number) =>
  n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(2)}M` : n >= 1_000 ? `${Math.round(n / 1_000)}K` : String(n)

type Level = 'ok' | 'near' | 'over' | 'unlimited'
const levelOf = (row: QuotaRow): Level => {
  if (row.limit === null) return 'unlimited'
  const ratio = row.limit === 0 ? (row.used > 0 ? Infinity : 1) : row.used / row.limit
  return ratio >= 1 ? 'over' : ratio >= 0.8 ? 'near' : 'ok'
}

function StatusBadge({ level }: { level: Level }) {
  if (level === 'over') return <Badge tone="danger">Limit reached</Badge>
  if (level === 'near') return <Badge tone="warning">Near limit</Badge>
  if (level === 'unlimited') return <Badge tone="neutral">Unlimited</Badge>
  return <Badge tone="success">On track</Badge>
}

function Group({ title, rows, onEdit }: { title: string; rows: QuotaRow[]; onEdit: (row: QuotaRow) => void }) {
  return (
    <section aria-label={title} className="grid gap-3">
      <h3 className="text-lg font-semibold">{title}</h3>
      <div className="overflow-x-auto rounded-xl border border-border">
        <Table aria-label={`${title} quota`}>
          <THead>
            <TR>
              <TH scope="col">Name</TH>
              <TH scope="col" className="w-[40%]">
                Tokens this month
              </TH>
              <TH scope="col">Status</TH>
              <TH scope="col">
                <span className="sr-only">Actions</span>
              </TH>
            </TR>
          </THead>
          <tbody>
            {rows.map((row) => {
              const level = levelOf(row)
              const percent = row.limit ? Math.min(100, Math.round((row.used / row.limit) * 100)) : 0
              return (
                <TR key={row.id}>
                  <TD>
                    <p className="font-medium break-words">{row.name}</p>
                    <p className="text-xs break-all text-muted-foreground">{row.detail}</p>
                  </TD>
                  <TD>
                    {row.limit === null ? (
                      <p className="text-sm">{compact(row.used)} used, no limit</p>
                    ) : (
                      <div className="grid gap-1.5">
                        <Progress aria-label={`${row.name} usage`} value={percent} />
                        <p className="text-xs text-muted-foreground">
                          {compact(row.used)} / {compact(row.limit)} · {percent}%
                        </p>
                      </div>
                    )}
                  </TD>
                  <TD>
                    <StatusBadge level={level} />
                  </TD>
                  <TD className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(row)}
                      aria-label={`Edit limit for ${row.name}`}
                    >
                      Edit limit
                    </Button>
                  </TD>
                </TR>
              )
            })}
          </tbody>
        </Table>
      </div>
    </section>
  )
}

export function QuotaPanel({
  demo,
  onRetry,
  workspaces,
  setWorkspaces,
  users,
  setUsers,
}: {
  demo: DemoState
  onRetry: () => void
  workspaces: QuotaRow[]
  setWorkspaces: Dispatch<SetStateAction<QuotaRow[]>>
  users: QuotaRow[]
  setUsers: Dispatch<SetStateAction<QuotaRow[]>>
}) {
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

  const all = [...workspaces, ...users]
  const totalUsed = all.reduce((sum, r) => sum + r.used, 0)
  const near = all.filter((r) => levelOf(r) === 'near').length
  const over = all.filter((r) => levelOf(r) === 'over').length

  return (
    <div className="grid gap-8">
      <div className="grid gap-3 sm:grid-cols-3">
        <KpiCard label="Tokens used this month" value={compact(totalUsed)} />
        <KpiCard label="Close to the limit (80%+)" value={String(near)} />
        <KpiCard label="At the limit" value={String(over)} />
      </div>
      <Group title="Workspaces" rows={workspaces} onEdit={(row) => setEditing({ row, group: 'workspace' })} />
      <Group title="Learners" rows={users} onEdit={(row) => setEditing({ row, group: 'user' })} />
      {editing && (
        <EditLimitDialog key={editing.row.id} row={editing.row} onClose={() => setEditing(undefined)} onSave={update} />
      )}
    </div>
  )
}
