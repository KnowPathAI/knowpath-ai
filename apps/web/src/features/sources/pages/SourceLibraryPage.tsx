import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, FileText, Film, Headphones, Globe, Trash2, Upload, RotateCw, Image } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DataTable } from '@/components/shared/data-table'
import { FilterBar } from '@/components/shared/filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { ProcessStatusBadge } from '@/components/shared/process-status-badge'
import { folders, tags, type Entry } from '@/mocks/sources'
import { matches, phases, useLibrary } from '../library'
import { SourceFilter } from '../SourceFilter'
import { useLoadState } from '../use-load-state'

function SourceName({ item }: { item: Entry }) {
  const { preview } = useLibrary()
  const Icon =
    item.type === 'Web'
      ? Globe
      : item.type === 'MP4'
        ? Film
        : item.type === 'MP3'
          ? Headphones
          : item.type === 'MD'
            ? BookOpen
            : ['PNG', 'JPG', 'JPEG'].includes(item.type)
              ? Image
              : FileText
  return (
    <div className="flex items-center gap-3">
      <span className="rounded-lg bg-primary-soft p-2 text-primary">
        <Icon className="size-5" />
      </span>
      <div className="min-w-36 max-w-72">
        <button
          type="button"
          className="block text-left font-medium break-all hover:underline disabled:no-underline"
          disabled={item.status !== 'INDEXED'}
          onClick={() => preview(item)}
        >
          {item.name}
        </button>
        <p className="mt-1 text-xs text-muted-foreground">
          {item.type}
          {item.pages ? ` · ${item.pages} pages` : ''} · {item.date}
        </p>
      </div>
    </div>
  )
}
export function SourceLibraryPage() {
  const { items, retry, remove } = useLibrary()
  const [folder, setFolder] = useState('All folders')
  const [tag, setTag] = useState('All tags')
  const [query, setQuery] = useState('')
  const state = useLoadState()
  const filtered = items.filter(
    (item) =>
      (folder === 'All folders' || folder === item.folder) &&
      (tag === 'All tags' || tag === item.tag) &&
      matches(item, query),
  )
  const clear = () => {
    setQuery('')
    setFolder('All folders')
    setTag('All tags')
  }
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-7 p-4 sm:p-8">
      <PageHeader
        title="Source library"
        description={`${items.length} sources · ${items.filter((i) => i.status === 'INDEXED').length} indexed`}
        actions={
          <Button asChild>
            <Link to="/sources/upload">
              <Upload />
              Upload files
            </Link>
          </Button>
        }
      />
      <FilterBar query={query} onQueryChange={setQuery} searchLabel="Search library" onClear={clear}>
        <SourceFilter label="Folder" options={['All folders', ...folders]} value={folder} onChange={setFolder} />
        <SourceFilter label="Tag" options={['All tags', ...tags]} value={tag} onChange={setTag} />
        {!query && (tag !== 'All tags' || folder !== 'All folders') && (
          <Button size="sm" variant="ghost" onClick={clear}>
            Clear filters
          </Button>
        )}
      </FilterBar>
      <DataTable
        {...state}
        label="Sources"
        rows={filtered}
        getRowId={(item) => item.id}
        columns={[
          { id: 'name', header: 'Source', cell: (item) => <SourceName item={item} /> },
          { id: 'folder', header: 'Folder', cell: (item) => item.folder },
          { id: 'tag', header: 'Tag', cell: (item) => <Badge className="whitespace-nowrap">{item.tag}</Badge> },
          {
            id: 'status',
            header: 'Status',
            cell: (item) => <ProcessStatusBadge status={phases[item.status]} label={item.status} />,
          },
        ]}
        actions={(item) => (
          <div className="flex items-center gap-1">
            {item.status === 'FAILED' && (
              <Button variant="outline" size="sm" onClick={() => retry(item)}>
                <RotateCw />
                Retry
              </Button>
            )}
            <Button variant="ghost" size="icon-sm" aria-label={`Delete ${item.name}`} onClick={() => remove(item)}>
              <Trash2 />
            </Button>
          </div>
        )}
      />
    </div>
  )
}
