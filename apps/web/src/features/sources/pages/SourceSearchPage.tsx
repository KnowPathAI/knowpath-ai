import { useState } from 'react'
import { BookOpen, Files } from 'lucide-react'
import { SearchInput } from '@/components/ui/input'
import { Alert } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/empty-state'
import { SearchResultItem } from '@/components/shared/search-result-item'
import { PageHeader } from '@/components/shared/page-header'
import { wikiPages } from '@/mocks/sources'
import { matches, useLibrary } from '../library'
import { useLoadState } from '../use-load-state'
export function SourceSearchPage() {
  const [query, setQuery] = useState('')
  const { items, preview } = useLibrary()
  const { loading, error, onRetry } = useLoadState()
  const results = [...items, ...wikiPages].filter((item) => item.status === 'INDEXED' && matches(item, query))
  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 p-4 sm:p-8">
      <PageHeader title="Search" description="Find indexed sources and wiki pages across all folders." />
      <SearchInput
        aria-label="Search sources and wiki"
        placeholder="Try binary search or PostgreSQL"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="w-full"
      />
      {loading ? (
        <Skeleton className="h-28" role="status" aria-label="Searching" />
      ) : error ? (
        <Alert tone="danger">
          {error}{' '}
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </Alert>
      ) : results.length ? (
        <section className="grid min-w-0 grid-cols-1 gap-3">
          <p role="status" className="text-sm text-muted-foreground">
            {results.length} {results.length === 1 ? 'result' : 'results'}
          </p>
          {results.map((item) => (
            <SearchResultItem
              key={item.id}
              title={item.name}
              snippet={item.text || item.tag}
              meta={[item.type, item.folder, item.date].join(' · ')}
              leading={
                item.type === 'Wiki' ? (
                  <BookOpen className="size-5 shrink-0 text-primary" />
                ) : (
                  <Files className="size-5 shrink-0 text-primary" />
                )
              }
              onSelect={() => preview(item)}
            />
          ))}
        </section>
      ) : (
        <EmptyState
          title="No results"
          description="Check the spelling or try a broader search."
          action={
            <Button variant="outline" onClick={() => setQuery('')}>
              Clear search
            </Button>
          }
        />
      )}
    </div>
  )
}
