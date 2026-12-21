import { useMemo, useState } from 'react'
import { Combobox } from '@/components/ui/combobox'
import { MultiSelect } from '@/components/ui/multi-select'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { DataTable, type TableSort } from '@/components/shared/data-table'
import { FilterBar } from '@/components/shared/filter-bar'
import { ResourcePicker } from '@/components/shared/resource-picker'
import { SearchResultItem } from '@/components/shared/search-result-item'
import { resourceOptions, tableSources } from '@/mocks/ui-kit'
import { Block, DocPage } from './Block'

export function CollectionsPage() {
  const [choice, setChoice] = useState('lecture')
  const [tags, setTags] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [resources, setResources] = useState<string[]>([])
  const [result, setResult] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [sort, setSort] = useState<TableSort>({ id: 'name', direction: 'asc' })
  const [state, setState] = useState('ready')
  const options = resourceOptions.map((resource) => ({
    value: resource.id,
    label: resource.title,
    disabled: resource.disabled,
  }))
  const filtered = useMemo(
    () =>
      tableSources
        .filter(
          (row) => row.name.toLowerCase().includes(query.toLowerCase()) && (!tags.length || tags.includes(row.type)),
        )
        .sort(
          (a, b) =>
            (sort.id === 'pages' ? a.pages - b.pages : a.name.localeCompare(b.name)) *
            (sort.direction === 'asc' ? 1 : -1),
        ),
    [query, tags, sort],
  )
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)))
  return (
    <DocPage title="Collections" description="Search, select, filter and paginate data with controlled components.">
      <Block title="Searchable selection">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="grid content-start gap-2">
            <p className="text-sm font-medium">Single resource</p>
            <Combobox label="Single resource" options={options} value={choice} onChange={setChoice} />
          </div>
          <div className="grid content-start gap-2">
            <p className="text-sm font-medium">Source types</p>
            <MultiSelect
              label="Source types"
              options={[
                { value: 'PDF', label: 'PDF' },
                { value: 'Markdown', label: 'Markdown' },
              ]}
              value={tags}
              onChange={(values) => {
                setTags(values)
                setPage(1)
              }}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Combobox label="Loading selection" options={[]} loading onChange={() => {}} />
          <Combobox
            label="Unavailable selection"
            options={[]}
            error="Options could not be loaded."
            onChange={() => {}}
          />
        </div>
      </Block>
      <Block title="Filters, table and pagination">
        <FilterBar
          query={query}
          onQueryChange={(value) => {
            setQuery(value)
            setPage(1)
          }}
          searchLabel="Search demo sources"
          filters={tags.map((tag) => ({ id: tag, label: tag }))}
          onRemoveFilter={(id) => {
            setTags((values) => values.filter((value) => value !== id))
            setPage(1)
          }}
          onClear={() => {
            setTags([])
            setQuery('')
            setPage(1)
          }}
        >
          <Select value={state} onValueChange={setState}>
            <SelectTrigger aria-label="Table state" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {['ready', 'loading', 'empty', 'error'].map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterBar>
        <DataTable
          label="Demo sources"
          rows={state === 'empty' ? [] : filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
          columns={[
            { id: 'name', header: 'Name', sortable: true, cell: (row) => row.name },
            { id: 'type', header: 'Type', cell: (row) => row.type },
            { id: 'pages', header: 'Pages', sortable: true, cell: (row) => row.pages },
          ]}
          getRowId={(row) => row.id}
          getRowLabel={(row) => row.name}
          loading={state === 'loading'}
          error={state === 'error' ? 'This is a sample loading error.' : undefined}
          onRetry={() => setState('ready')}
          selectedIds={selected}
          onSelectionChange={setSelected}
          sort={sort}
          onSortChange={setSort}
          pagination={{
            page: currentPage,
            pageSize,
            total: state === 'empty' ? 0 : filtered.length,
            onPageChange: setPage,
            onPageSizeChange: setPageSize,
          }}
        />
      </Block>
      <Block title="Resource picker">
        <ResourcePicker
          resources={resourceOptions}
          selectedIds={resources}
          onSelectionChange={setResources}
          maxSelected={3}
        />
      </Block>
      <Block title="Search results">
        <div className="grid gap-2">
          {resourceOptions.slice(0, 2).map((resource) => (
            <SearchResultItem
              key={resource.id}
              title={resource.title}
              snippet={resource.description}
              meta={resource.group}
              selected={result === resource.id}
              onSelect={() => setResult(resource.id)}
            />
          ))}
        </div>
        {result && (
          <Button type="button" size="sm" variant="ghost" onClick={() => setResult('')}>
            Clear result selection
          </Button>
        )}
      </Block>
    </DocPage>
  )
}
