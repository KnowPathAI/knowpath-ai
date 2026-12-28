import { useState } from 'react'
import { Link } from 'react-router-dom'
import { NewFolder } from '../NewFolder'
import { selectFiles } from '@/lib/file-selection'
import { Alert } from '@/components/ui/alert'
import { EmptyState } from '@/components/shared/empty-state'
import {
  Folder,
  List,
  LayoutGrid,
  ChevronRight,
  BookOpen,
  FileText,
  Film,
  Headphones,
  Globe,
  Trash2,
  Upload,
  RotateCw,
  Image,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DataTable } from '@/components/shared/data-table'
import { FilterBar } from '@/components/shared/filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { ProcessStatusBadge } from '@/components/shared/process-status-badge'
import { tags, type Entry } from '@/mocks/sources'
import { childrenOf, uploadLimits, matches, phases, useLibrary } from '../library'
import { SourceFilter } from '../SourceFilter'
import { SourceLoadError } from '../SourceLoadError'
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
      <div className="min-w-0 max-w-72">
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
  const { folder, folders, setFolder, items, retry, remove, add } = useLibrary()
  const [tag, setTag] = useState('All tags')
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('This folder')
  const [grid, setGrid] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const state = useLoadState()
  const all = scope === 'All folders'
  const parts = folder.split('/')
  const filtered = items.filter(
    (item) => (all || item.folder === folder) && (tag === 'All tags' || tag === item.tag) && matches(item, query),
  )
  const visibleFolders =
    tag === 'All tags'
      ? (all ? folders : childrenOf(folders, folder)).filter((path) =>
          path.split('/').at(-1)?.toLowerCase().includes(query.trim().toLowerCase()),
        )
      : []
  function clear() {
    setQuery('')
    setTag('All tags')
    setScope('This folder')
    setError('')
  }
  function navigate(path: string) {
    clear()
    setFolder(path)
  }
  function location(item: Entry) {
    return (
      <button
        className="max-w-56 text-left text-sm wrap-anywhere text-muted-foreground hover:text-primary hover:underline"
        onClick={() => navigate(item.folder)}
      >
        {item.folder.split('/').join(' / ')}
      </button>
    )
  }
  function actions(item: Entry) {
    return (
      <div className="flex items-center gap-1">
        {item.status === 'FAILED' && (
          <Button variant="outline" size="sm" onClick={() => retry(item)}>
            <RotateCw />
            Retry
          </Button>
        )}
        <Button variant="ghost" size="icon-sm" aria-label={'Delete ' + item.name} onClick={() => remove(item)}>
          <Trash2 />
        </Button>
      </div>
    )
  }
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 p-4 sm:p-8">
      <PageHeader
        title="Source library"
        description={items.length + ' sources · ' + items.filter((i) => i.status === 'INDEXED').length + ' indexed'}
        actions={
          <>
            <NewFolder parent={folder} onCreated={navigate} />
            <Button asChild>
              <Link to="/sources/upload">
                <Upload />
                Upload files
              </Link>
            </Button>
          </>
        }
      />
      <FilterBar query={query} onQueryChange={setQuery} searchLabel="Search library" onClear={clear}>
        <SourceFilter label="Search scope" options={['This folder', 'All folders']} value={scope} onChange={setScope} />
        <SourceFilter label="Tag" options={['All tags', ...tags]} value={tag} onChange={setTag} />
        {!query && (tag !== 'All tags' || all) && (
          <Button size="sm" variant="ghost" onClick={clear}>
            Clear filters
          </Button>
        )}
      </FilterBar>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Folder path" className="flex min-w-0 flex-wrap items-center gap-2">
          {parts.map((name, i) => (
            <span key={i} className="flex min-w-0 items-center gap-2">
              {i > 0 && <ChevronRight className="size-4 shrink-0 text-muted-foreground" />}
              <button
                aria-current={i === parts.length - 1 ? 'page' : undefined}
                className="text-left font-medium wrap-anywhere text-muted-foreground hover:underline aria-[current=page]:text-foreground"
                onClick={() => navigate(parts.slice(0, i + 1).join('/'))}
              >
                {name}
              </button>
            </span>
          ))}
        </nav>
        <div className="flex gap-1 rounded-xl border p-1">
          <Button
            size="icon-sm"
            variant={!grid ? 'soft' : 'ghost'}
            aria-label="List view"
            aria-pressed={!grid}
            onClick={() => setGrid(false)}
          >
            <List />
          </Button>
          <Button
            size="icon-sm"
            variant={grid ? 'soft' : 'ghost'}
            aria-label="Grid view"
            aria-pressed={grid}
            onClick={() => setGrid(true)}
          >
            <LayoutGrid />
          </Button>
        </div>
      </div>
      {state.error && !state.loading ? (
        <SourceLoadError message={state.error} onRetry={state.onRetry} />
      ) : (
        <section
          aria-label="Folder contents"
          className={
            'grid min-w-0 grid-cols-1 gap-5 rounded-xl ' + (dragging ? 'bg-primary-soft ring-2 ring-primary' : '')
          }
          onDragOver={(event) => {
            event.preventDefault()
            if (event.dataTransfer.types.includes('Files') && !state.loading) setDragging(true)
          }}
          onDragLeave={(event) => {
            if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget))
              setDragging(false)
          }}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            if (state.loading) return
            const { accepted, rejected } = selectFiles(Array.from(event.dataTransfer.files), uploadLimits)
            const files = accepted.filter((file) => file.size)
            if (files.length) {
              add(files, folder, tag === 'All tags' ? tags[0] : tag)
              clear()
            }
            setError(
              [
                ...rejected.map((r) => r.file.name + ': ' + r.reason),
                ...(accepted.length > files.length ? ['Empty files cannot be indexed.'] : []),
              ].join(' '),
            )
          }}
        >
          {!state.loading && (
            <>
              {visibleFolders.length > 0 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleFolders.map((path) => (
                    <Button
                      key={path}
                      variant="outline"
                      className="h-auto min-w-0 justify-start gap-3 py-3 text-left wrap-anywhere whitespace-normal"
                      onClick={() => navigate(path)}
                    >
                      <Folder className="size-5 fill-primary-soft text-primary" />
                      {all ? path.split('/').slice(1).join(' / ') : path.split('/').at(-1)}
                    </Button>
                  ))}
                </div>
              )}
              {error && (
                <Alert tone="danger" className="wrap-anywhere">
                  {error}
                </Alert>
              )}
            </>
          )}
          {state.loading || (!grid && filtered.length > 0) ? (
            <DataTable
              loading={state.loading}
              label="Sources"
              rows={filtered}
              getRowId={(item) => item.id}
              columns={[
                {
                  id: 'name',
                  header: 'Source',
                  cell: (item) => (
                    <div className="min-w-48">
                      <SourceName item={item} />
                    </div>
                  ),
                },
                { id: 'folder', header: 'Folder', cell: location },
                { id: 'tag', header: 'Tag', cell: (item) => <Badge className="whitespace-nowrap">{item.tag}</Badge> },
                {
                  id: 'status',
                  header: 'Status',
                  cell: (item) => <ProcessStatusBadge status={phases[item.status]} label={item.status} />,
                },
              ]}
              actions={actions}
            />
          ) : filtered.length ? (
            <ul aria-label="Sources" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((item) => (
                <li key={item.id} className="flex min-w-0 flex-col items-start gap-3 rounded-xl border p-4">
                  <div className="w-full">
                    <SourceName item={item} />
                  </div>
                  {location(item)}
                  <Badge>{item.tag}</Badge>
                  <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-2">
                    <ProcessStatusBadge status={phases[item.status]} label={item.status} />
                    {actions(item)}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            !visibleFolders.length &&
            (query || tag !== 'All tags' || all ? (
              <EmptyState title="No results" description="Try another search or clear your filters." />
            ) : (
              <EmptyState title="Empty folder" description="Upload files or create a folder to get started." />
            ))
          )}
          {!state.loading && (
            <p className="rounded-xl border border-dashed p-4 text-center text-sm wrap-anywhere text-muted-foreground">
              Drop files here to upload to {folder.split('/').at(-1)} · {tag === 'All tags' ? tags[0] : tag}
            </p>
          )}
        </section>
      )}
    </div>
  )
}
