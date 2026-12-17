import { useId, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, THead, TR, TH, TD } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert } from '@/components/ui/alert'
import { EmptyState } from './empty-state'
import { Pagination } from './pagination'

export type DataColumn<T> = { id: string; header: string; cell: (row: T) => ReactNode; sortable?: boolean }
export type TableSort = { id: string; direction: 'asc' | 'desc' }

export function DataTable<T>({
  label,
  rows,
  columns,
  getRowId,
  getRowLabel,
  loading = false,
  error,
  onRetry,
  sort,
  onSortChange,
  selectedIds,
  onSelectionChange,
  pagination,
  actions,
}: {
  label: string
  rows: T[]
  columns: DataColumn<T>[]
  getRowId: (row: T) => string
  getRowLabel?: (row: T) => string
  loading?: boolean
  error?: string
  onRetry?: () => void
  sort?: TableSort
  onSortChange?: (sort: TableSort) => void
  selectedIds?: string[]
  onSelectionChange?: (ids: string[]) => void
  pagination?: {
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
    onPageSizeChange?: (size: number) => void
  }
  actions?: (row: T) => ReactNode
}) {
  const id = useId()
  const selected = selectedIds ?? []
  const ids = rows.map(getRowId)
  const all = ids.length > 0 && ids.every((key) => selected.includes(key))
  const some = ids.some((key) => selected.includes(key))
  const selectAll = () =>
    onSelectionChange?.(all ? selected.filter((key) => !ids.includes(key)) : [...new Set([...selected, ...ids])])
  return (
    <section aria-label={label} aria-busy={loading} className="grid min-w-0 grid-cols-1 gap-3">
      {loading ? (
        <div role="status" aria-label={`Loading ${label}`} className="grid gap-2">
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </div>
      ) : error ? (
        <Alert tone="danger" title="Could not load data">
          {error}
          {onRetry && (
            <Button type="button" variant="outline" size="sm" className="mt-2" onClick={onRetry}>
              Try again
            </Button>
          )}
        </Alert>
      ) : rows.length === 0 ? (
        <EmptyState title="No results" description="Try another search or clear your filters." />
      ) : (
        <Table aria-describedby={id}>
          <caption id={id} className="sr-only">
            {label}
          </caption>
          <THead>
            <TR>
              {onSelectionChange && (
                <TH>
                  <Checkbox
                    aria-label="Select all rows on this page"
                    checked={all ? true : some ? 'indeterminate' : false}
                    onCheckedChange={selectAll}
                  />
                </TH>
              )}
              {columns.map((column) => (
                <TH
                  key={column.id}
                  scope="col"
                  aria-sort={
                    sort?.id === column.id ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined
                  }
                >
                  {column.sortable && onSortChange ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        onSortChange({
                          id: column.id,
                          direction: sort?.id === column.id && sort.direction === 'asc' ? 'desc' : 'asc',
                        })
                      }
                    >
                      {column.header}
                      <span aria-hidden>{sort?.id === column.id ? (sort.direction === 'asc' ? '↑' : '↓') : '↕'}</span>
                    </Button>
                  ) : (
                    column.header
                  )}
                </TH>
              ))}
              {actions && <TH scope="col">Actions</TH>}
            </TR>
          </THead>
          <tbody>
            {rows.map((row) => {
              const key = getRowId(row)
              return (
                <TR key={key} aria-selected={onSelectionChange ? selected.includes(key) : undefined}>
                  {onSelectionChange && (
                    <TD>
                      <Checkbox
                        aria-label={`Select ${getRowLabel?.(row) ?? key}`}
                        checked={selected.includes(key)}
                        onCheckedChange={() =>
                          onSelectionChange(
                            selected.includes(key) ? selected.filter((item) => item !== key) : [...selected, key],
                          )
                        }
                      />
                    </TD>
                  )}
                  {columns.map((column) => (
                    <TD key={column.id}>{column.cell(row)}</TD>
                  ))}
                  {actions && <TD>{actions(row)}</TD>}
                </TR>
              )
            })}
          </tbody>
        </Table>
      )}
      {onSelectionChange && (
        <p role="status" className="text-sm text-muted-foreground">
          {selected.length} selected
        </p>
      )}
      {pagination && <Pagination {...pagination} disabled={loading} />}
    </section>
  )
}
