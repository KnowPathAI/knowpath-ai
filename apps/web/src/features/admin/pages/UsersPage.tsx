import { useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable, type DataColumn } from '@/components/shared/data-table'
import { FilterBar } from '@/components/shared/filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { useDemoState } from '@/lib/demo-state'
import { adminUsers, type AdminUser } from '@/mocks/qa-admin'

const PAGE_SIZE = 5
const STATUS_FILTERS = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
]

const columns: DataColumn<AdminUser>[] = [
  {
    id: 'name',
    header: 'User',
    cell: (u) => (
      <div className="min-w-0">
        <p className="font-medium break-words">{u.name}</p>
        <p className="text-xs break-all text-muted-foreground">{u.email}</p>
      </div>
    ),
  },
  { id: 'role', header: 'Role', cell: (u) => u.role },
  {
    id: 'status',
    header: 'Status',
    cell: (u) => (
      <Badge tone={u.status === 'active' ? 'success' : 'warning'}>
        {u.status === 'active' ? 'Active' : 'Suspended'}
      </Badge>
    ),
  },
  { id: 'lastActive', header: 'Last active', cell: (u) => u.lastActive },
]

export function UsersPage() {
  const { state: demo, clear } = useDemoState()
  const [users, setUsers] = useState(adminUsers)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [deleting, setDeleting] = useState<AdminUser>()
  const [message, setMessage] = useState<string>()

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter(
      (u) => (status === 'all' || u.status === status) && (!q || `${u.name} ${u.email}`.toLowerCase().includes(q)),
    )
  }, [users, query, status])
  // After deleting the last row of the last page, fall back to the new last page.
  const lastPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, lastPage)
  const rows = demo === 'empty' ? [] : filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const total = demo === 'empty' ? 0 : filtered.length

  const toggle = (user: AdminUser) => {
    const next = user.status === 'active' ? 'suspended' : 'active'
    setUsers((all) => all.map((u) => (u.id === user.id ? { ...u, status: next } : u)))
    setMessage(`${user.name} was ${next === 'suspended' ? 'suspended' : 'restored'}.`)
  }

  return (
    <div className="mx-auto grid max-w-[900px] grid-cols-1 gap-6 p-4 sm:p-8">
      <PageHeader title="Users" description="Find an account, suspend it or delete it." />
      <FilterBar
        query={query}
        onQueryChange={(value) => {
          setQuery(value)
          setPage(1)
        }}
        searchLabel="Search users"
        disabled={demo === 'loading'}
      >
        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value)
            setPage(1)
          }}
        >
          <SelectTrigger aria-label="Status" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTERS.map((f) => (
              <SelectItem key={f.value} value={f.value}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterBar>
      {message && (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}
      <DataTable
        label="Users"
        rows={rows}
        columns={columns}
        getRowId={(u) => u.id}
        loading={demo === 'loading'}
        error={demo === 'error' ? 'The user list is not available right now.' : undefined}
        onRetry={clear}
        pagination={{ page: current, pageSize: PAGE_SIZE, total, onPageChange: setPage }}
        actions={(user) => (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => toggle(user)}
              aria-label={`${user.status === 'active' ? 'Suspend' : 'Restore'} ${user.name}`}
            >
              {user.status === 'active' ? 'Suspend' : 'Restore'}
            </Button>
            <Button variant="danger" size="sm" onClick={() => setDeleting(user)} aria-label={`Delete ${user.name}`}>
              Delete
            </Button>
          </div>
        )}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={`Delete ${deleting?.name ?? 'this account'}?`}
        description="The account and its private data are removed. Shared wikis stay with their workspace."
        confirmLabel="Delete account"
        destructive
        onConfirm={() => {
          if (!deleting) return
          setUsers((all) => all.filter((u) => u.id !== deleting.id))
          setMessage(`${deleting.name} was deleted.`)
        }}
      />
    </div>
  )
}
