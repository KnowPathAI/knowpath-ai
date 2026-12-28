import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Route } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { EmptyState } from '@/components/shared/empty-state'
import { useStudy } from '../StudySession'
import { PathCard } from '../PathCard'
import { pathProgress, pathStatus } from '../path-state'

type Filter = 'all' | 'in-progress' | 'completed'

export function PathsPage() {
  const session = useStudy()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const rows = session.paths
    .map((path) => ({ path, progress: pathProgress(path, session.scores) }))
    .filter(({ path, progress }) => {
      const text = `${path.title} ${path.category} ${path.level}`.toLowerCase()
      if (!text.includes(query.trim().toLowerCase())) return false
      return filter === 'all' || pathStatus(progress) === filter
    })
  return (
    <div className="grid grid-cols-1 gap-6 p-4 sm:p-8 [&>*]:min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-xl font-semibold">
          <Icon icon={Route} size="md" className="text-primary" />
          Learning paths
        </h1>
        <Button asChild>
          <Link to="/study/paths/new">
            <Icon icon={Plus} />
            New path
          </Link>
        </Button>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-border">
        <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
          <TabsList className="border-b-0">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="in-progress">In progress</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>
        </Tabs>
        <SearchInput
          aria-label="Search learning paths"
          placeholder="Search paths…"
          className="mb-2 w-full sm:w-72"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {rows.length === 0 ? (
        <EmptyState title="No paths match" description="Clear the search or switch the tab." />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ path, progress }) => (
            <li key={path.id}>
              <PathCard path={path} progress={progress} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
