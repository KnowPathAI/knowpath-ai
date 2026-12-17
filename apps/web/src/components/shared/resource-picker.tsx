import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { SearchInput } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert } from '@/components/ui/alert'
import { EmptyState } from './empty-state'

export type ResourceOption = { id: string; title: string; description?: string; group?: string; disabled?: boolean }

export function ResourcePicker({
  label = 'Resources',
  resources,
  selectedIds,
  onSelectionChange,
  loading = false,
  error,
  maxSelected,
  disabled = false,
}: {
  label?: string
  resources: ResourceOption[]
  selectedIds: string[]
  onSelectionChange: (ids: string[]) => void
  loading?: boolean
  error?: string
  maxSelected?: number
  disabled?: boolean
}) {
  const [query, setQuery] = useState('')
  const id = useId()
  const visible = resources.filter((item) =>
    `${item.title} ${item.description ?? ''} ${item.group ?? ''}`.toLowerCase().includes(query.toLowerCase()),
  )
  const limit = maxSelected !== undefined && selectedIds.length >= maxSelected
  const available = visible.filter((item) => !item.disabled && !selectedIds.includes(item.id)).map((item) => item.id)
  return (
    <section aria-label={label} aria-busy={loading} className="grid min-w-0 gap-3">
      <SearchInput
        aria-label={`Search ${label}`}
        placeholder={`Search ${label.toLowerCase()}…`}
        value={query}
        disabled={disabled}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-sm text-muted-foreground">
          {selectedIds.length} selected{maxSelected !== undefined && ` / ${maxSelected}`}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled || loading || !!error || !!limit || !available.length}
            onClick={() =>
              onSelectionChange([
                ...selectedIds,
                ...available.slice(
                  0,
                  maxSelected === undefined ? available.length : Math.max(0, maxSelected - selectedIds.length),
                ),
              ])
            }
          >
            Select visible
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled || !selectedIds.length}
            onClick={() => onSelectionChange([])}
          >
            Clear selection
          </Button>
        </div>
      </div>
      {loading ? (
        <div role="status" aria-label="Loading resources">
          <Skeleton className="h-24" />
        </div>
      ) : error ? (
        <Alert tone="danger">{error}</Alert>
      ) : visible.length === 0 ? (
        <EmptyState title="No resources found" description="Try another search." />
      ) : (
        <ul className="max-h-72 overflow-y-auto rounded-xl border border-border p-2">
          {visible.map((resource, index) => {
            const checked = selectedIds.includes(resource.id)
            return (
              <li key={resource.id} className="flex items-start gap-3 rounded-lg p-2 hover:bg-rail">
                <Checkbox
                  id={`${id}-${index}`}
                  checked={checked}
                  disabled={disabled || resource.disabled || (!checked && limit)}
                  className="mt-0.5"
                  onCheckedChange={() =>
                    onSelectionChange(
                      checked ? selectedIds.filter((key) => key !== resource.id) : [...selectedIds, resource.id],
                    )
                  }
                />
                <label htmlFor={`${id}-${index}`} className="min-w-0 flex-1 text-sm break-words">
                  <span className="font-medium">{resource.title}</span>
                  {resource.group && <span className="block text-xs text-muted-foreground">{resource.group}</span>}
                  {resource.description && <span className="block text-muted-foreground">{resource.description}</span>}
                </label>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
