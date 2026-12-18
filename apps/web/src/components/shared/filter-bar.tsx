import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/input'

export function FilterBar({
  query,
  onQueryChange,
  searchLabel = 'Search',
  filters = [],
  onRemoveFilter,
  onClear,
  children,
  disabled = false,
}: {
  query: string
  onQueryChange: (query: string) => void
  searchLabel?: string
  filters?: { id: string; label: string }[]
  onRemoveFilter?: (id: string) => void
  onClear?: () => void
  children?: ReactNode
  disabled?: boolean
}) {
  return (
    <section aria-label="Filters" className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          aria-label={searchLabel}
          placeholder={searchLabel}
          value={query}
          disabled={disabled}
          onChange={(event) => onQueryChange(event.target.value)}
          className="w-full min-w-0 sm:w-64"
        />
        {children}
        {onClear && (query || filters.length > 0) && (
          <Button type="button" size="sm" variant="ghost" onClick={onClear} disabled={disabled}>
            Clear filters
          </Button>
        )}
      </div>
      {filters.length > 0 && (
        <ul aria-label="Active filters" className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <li key={filter.id} className="flex max-w-full items-center gap-1 rounded-lg bg-rail px-2 py-1 text-sm">
              <span className="min-w-0 break-words">{filter.label}</span>
              {onRemoveFilter && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remove ${filter.label}`}
                  disabled={disabled}
                  onClick={() => onRemoveFilter(filter.id)}
                >
                  <Icon icon={X} />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
