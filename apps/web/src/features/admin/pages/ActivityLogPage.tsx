import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ChevronRight, RefreshCw } from 'lucide-react'
import { cn } from 'cn'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TD, TH, THead, TR } from '@/components/ui/table'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar } from '@/components/shared/filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { Pagination } from '@/components/shared/pagination'
import { useDemoState } from '@/lib/demo-state'
import { AUDIT_NOW, auditLogs, type AuditAction, type AuditLog } from '@/mocks/qa-admin'

const PAGE_SIZE = 10
const REFRESH_MS = 600

const RANGES = [
  { value: '24h', label: 'Last 24 hours', hours: 24 },
  { value: '7d', label: 'Last 7 days', hours: 24 * 7 },
  { value: '30d', label: 'Last 30 days', hours: 24 * 30 },
]
const ACTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'All actions' },
  { value: 'login', label: 'Sign in' },
  { value: 'login_failed', label: 'Failed sign in' },
  { value: 'create', label: 'Create' },
  { value: 'update', label: 'Update' },
  { value: 'delete', label: 'Delete' },
  { value: 'suspend', label: 'Suspend' },
  { value: 'restore', label: 'Restore' },
  { value: 'quota_change', label: 'Change quota' },
  { value: 'provider_change', label: 'Change provider' },
  { value: 'token_revoke', label: 'Revoke token' },
]
const label = (a: AuditAction) => ACTIONS.find((x) => x.value === a)?.label ?? a

// Sign-ins are most of the rows, so they stay neutral; colour is for changes and for what needs attention.
const TONE: Record<AuditAction, 'neutral' | 'success' | 'info' | 'warning' | 'danger'> = {
  login: 'neutral',
  login_failed: 'danger',
  create: 'success',
  update: 'info',
  delete: 'danger',
  suspend: 'warning',
  restore: 'success',
  quota_change: 'warning',
  provider_change: 'warning',
  token_revoke: 'danger',
}

const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' })
const day = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'Asia/Ho_Chi_Minh' })
const ok = (l: AuditLog) => l.statusCode < 400

function Result({ log }: { log: AuditLog }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span aria-hidden className={cn('size-1.5 rounded-full', ok(log) ? 'bg-success' : 'bg-danger')} />
      <span className={ok(log) ? undefined : 'text-danger'}>{ok(log) ? 'Success' : 'Failed'}</span>
    </span>
  )
}

function Field({ name, value }: { name: string; value: ReactNode }) {
  return (
    <div className="flex min-w-0 items-baseline gap-3 border-b border-border py-2">
      <dt className="w-28 shrink-0 text-xs text-muted-foreground">{name}</dt>
      <dd className="min-w-0 flex-1 text-sm [overflow-wrap:anywhere]">{value}</dd>
    </div>
  )
}

function Detail({ log }: { log: AuditLog }) {
  const fields: Array<[string, ReactNode]> = [
    ['Action', label(log.action)],
    ['Object type', log.resource],
    ['Object', log.target],
    ['Belongs to', log.context ?? '—'],
    ['Actor', log.actor],
    ['Role', log.role],
    ['Time', `${clock(log.at)} ${day(log.at)}`],
    ['Result', `${ok(log) ? 'Success' : 'Failed'} (${log.statusCode})`],
    ['Duration', `${log.durationMs} ms`],
    ['IP address', log.ip],
    ['Browser', log.browser],
    ['Operating system', log.os],
    ['Request', log.request],
    ['Request ID', log.requestId],
  ]
  const changes = Object.entries(log.changes ?? {})
  return (
    <div className="rounded-xl border border-border bg-background px-5 py-3 shadow-card">
      {log.error && (
        <p className="mb-2 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          <span className="font-medium">Error:</span> {log.error}
        </p>
      )}
      <dl className="grid gap-x-8 md:grid-cols-3">
        {fields.map(([name, value]) => (
          <Field key={name} name={name} value={value} />
        ))}
      </dl>
      {changes.length > 0 && (
        <>
          <p className="mt-4 mb-1 text-xs font-semibold text-muted-foreground">What changed</p>
          <dl className="grid gap-x-8 md:grid-cols-3">
            {changes.map(([name, value]) => (
              <Field key={name} name={name} value={value} />
            ))}
          </dl>
        </>
      )}
    </div>
  )
}

export function ActivityLogPage() {
  const { state: demo, clear } = useDemoState()
  const [query, setQuery] = useState('')
  const [range, setRange] = useState('7d')
  const [action, setAction] = useState('all')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState<string>()
  const [refreshing, setRefreshing] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const since = new Date(AUDIT_NOW).getTime() - (RANGES.find((r) => r.value === range)?.hours ?? 168) * 3_600_000
    return auditLogs.filter(
      (l) =>
        new Date(l.at).getTime() >= since &&
        (action === 'all' || l.action === action) &&
        (!q || l.actor.toLowerCase().includes(q)),
    )
  }, [query, range, action])
  const rows = demo === 'empty' ? [] : filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const total = demo === 'empty' ? 0 : filtered.length
  const filtering = query !== '' || action !== 'all' || range !== '7d'

  const reset = () => {
    setQuery('')
    setAction('all')
    setRange('7d')
    setPage(1)
  }
  const refresh = () => {
    setRefreshing(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setRefreshing(false), REFRESH_MS)
  }

  return (
    <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-6 p-4 sm:p-8">
      <PageHeader
        title="Activity log"
        description="Who did what, and when. Use the arrow at the start of a row to see the details."
      />
      <FilterBar
        query={query}
        onQueryChange={(value) => {
          setQuery(value)
          setPage(1)
        }}
        searchLabel="Search by email"
        disabled={demo === 'loading'}
      >
        <Select
          value={range}
          onValueChange={(value) => {
            setRange(value)
            setPage(1)
          }}
        >
          <SelectTrigger aria-label="Time range" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {RANGES.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={action}
          onValueChange={(value) => {
            setAction(value)
            setPage(1)
          }}
        >
          <SelectTrigger aria-label="Action" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ACTIONS.map((a) => (
              <SelectItem key={a.value} value={a.value}>
                {a.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {filtering && (
          <Button variant="ghost" size="sm" onClick={reset}>
            Clear filters
          </Button>
        )}
        <Button variant="outline" size="icon-sm" aria-label="Refresh" className="ml-auto" onClick={refresh}>
          <Icon icon={RefreshCw} className={refreshing ? 'animate-spin' : undefined} />
        </Button>
      </FilterBar>

      {demo === 'error' ? (
        <Alert tone="danger" title="Could not load the activity log">
          The log is not available right now.
          <Button variant="outline" size="sm" className="mt-2 block" onClick={clear}>
            Try again
          </Button>
        </Alert>
      ) : demo === 'loading' || refreshing ? (
        <div role="status" aria-label="Loading activity log" className="grid gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          title="No activity in this range"
          description={filtering ? 'Try another time range or action.' : 'Actions of your users will appear here.'}
          action={
            filtering ? (
              <Button variant="outline" onClick={reset}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-border">
            <Table aria-label="Activity log">
              <THead>
                <TR>
                  <TH scope="col" className="w-10">
                    <span className="sr-only">Details</span>
                  </TH>
                  <TH scope="col">Time</TH>
                  <TH scope="col">Action</TH>
                  <TH scope="col">Actor</TH>
                  <TH scope="col">Object</TH>
                  <TH scope="col">Result</TH>
                </TR>
              </THead>
              <tbody>
                {rows.map((log) => {
                  const expanded = open === log.id
                  return (
                    <Fragment key={log.id}>
                      <TR className={expanded ? 'bg-surface' : undefined}>
                        <TD>
                          <button
                            type="button"
                            aria-expanded={expanded}
                            aria-label={`${expanded ? 'Hide' : 'Show'} details: ${label(log.action)} by ${log.actor}`}
                            onClick={() => setOpen(expanded ? undefined : log.id)}
                            className="flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40"
                          >
                            <Icon icon={ChevronRight} className={cn('transition-transform', expanded && 'rotate-90')} />
                          </button>
                        </TD>
                        <TD className="whitespace-nowrap">
                          <p>{clock(log.at)}</p>
                          <p className="text-xs text-muted-foreground">{day(log.at)}</p>
                        </TD>
                        <TD>
                          <Badge tone={TONE[log.action]}>{label(log.action)}</Badge>
                        </TD>
                        <TD>
                          <p className="break-all">{log.actor}</p>
                          <p className="text-xs text-muted-foreground">{log.role}</p>
                        </TD>
                        <TD>
                          <p className="break-words">{log.target}</p>
                          <p className="text-xs text-muted-foreground">
                            {log.resource}
                            {log.context ? ` · ${log.context}` : ''}
                          </p>
                        </TD>
                        <TD>
                          <Result log={log} />
                        </TD>
                      </TR>
                      {expanded && (
                        <TR className="bg-surface">
                          <TD colSpan={6} className="px-4 pt-1 pb-4">
                            <Detail log={log} />
                          </TD>
                        </TR>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </Table>
          </div>
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            onPageChange={(next) => {
              setPage(next)
              setOpen(undefined)
            }}
            pageSizes={[PAGE_SIZE]}
          />
        </>
      )}
    </div>
  )
}
