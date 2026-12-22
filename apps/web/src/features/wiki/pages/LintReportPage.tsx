import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, FileQuestion, TriangleAlert, Unlink } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, THead, TH, TR, TD } from '@/components/ui/table'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { FilterBar } from '@/components/shared/filter-bar'
import { SidePanel } from '@/components/shared/side-panel'
import { EmptyState } from '@/components/shared/empty-state'
import { ContentState } from '@/components/shared/content-state'
import { lintIssues, useWikiDocuments, wikiHref, type LintIssue } from '@/mocks/wiki'
import { WikiState } from '../WikiState'

const categories = [
  { kind: 'Contradiction', label: 'Contradictions', icon: TriangleAlert },
  { kind: 'Outdated', label: 'Outdated pages', icon: Clock },
  { kind: 'Orphan', label: 'Orphan pages', icon: Unlink },
  { kind: 'Missing page', label: 'Missing pages', icon: FileQuestion },
]

export function LintReportPage() {
  const pages = useWikiDocuments()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState<LintIssue>()
  const [running, setRunning] = useState(false)
  const [lastRun, setLastRun] = useState('17 Dec 2026, 09:30')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const title = (id: string) => pages.find((page) => page.id === id)?.title ?? id
  const filtered = lintIssues.filter(
    (issue) =>
      (category === 'All' || issue.kind === category) &&
      `${issue.title} ${title(issue.pageId)} ${issue.evidence}`.toLowerCase().includes(query.toLowerCase()),
  )
  const run = () => {
    setRunning(true)
    timer.current = setTimeout(() => {
      setRunning(false)
      setLastRun(new Date().toLocaleString('en-GB'))
      toast.success('Sample lint report refreshed.')
    }, 600)
  }
  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden xl:flex-row">
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 content-start gap-8 overflow-auto p-4 sm:p-8">
        <PageHeader
          title="Lint report"
          description="Check wiki quality, review each finding against its sources, then edit the affected page. Use Graph to explore connections."
          actions={
            <>
              <Button variant="outline" asChild>
                <Link to="/wiki">Open Wiki</Link>
              </Button>
              <Button disabled={running} onClick={run}>
                {running ? 'Checking…' : 'Run lint'}
              </Button>
            </>
          }
        />
        <p className="text-xs text-muted-foreground">Sample findings · last run {lastRun}</p>
        <WikiState
          emptyTitle="No issues found"
          emptyDescription="The last check found no contradictions, outdated content, orphan pages or missing pages."
        >
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {categories.map((item) => (
              <StatCard
                key={item.kind}
                icon={item.icon}
                label={item.label}
                value={String(lintIssues.filter((issue) => issue.kind === item.kind).length)}
              />
            ))}
          </div>
          <ContentState
            state={running ? 'loading' : null}
            emptyTitle="No issues"
            emptyDescription="The wiki is ready to explore."
            onRetry={run}
          >
            <Tabs value={category} onValueChange={setCategory} className="grid min-w-0 grid-cols-1 gap-4">
              <div className="min-w-0">
                <TabsList
                  className="overflow-x-auto overflow-y-hidden pt-1 whitespace-nowrap"
                  aria-label="Issue category"
                >
                  {['All', ...categories.map((item) => item.kind)].map((kind) => (
                    <TabsTrigger key={kind} value={kind} className="shrink-0">
                      {kind} (
                      {kind === 'All' ? lintIssues.length : lintIssues.filter((issue) => issue.kind === kind).length})
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
              <FilterBar
                query={query}
                onQueryChange={setQuery}
                searchLabel="Search findings"
                onClear={() => setQuery('')}
              />
              <TabsContent value={category} className="min-w-0">
                <p role="status" className="mb-3 text-sm text-muted-foreground">
                  {filtered.length} findings · review evidence before editing a claim
                </p>
                {filtered.length ? (
                  <Table>
                    <caption className="sr-only">Wiki quality findings</caption>
                    <THead>
                      <TR>
                        <TH>Severity</TH>
                        <TH>Finding</TH>
                        <TH>Page</TH>
                        <TH>Action</TH>
                      </TR>
                    </THead>
                    <tbody>
                      {filtered.map((issue) => (
                        <TR key={issue.id}>
                          <TD>
                            <Badge
                              tone={
                                issue.severity === 'High'
                                  ? 'danger'
                                  : issue.severity === 'Medium'
                                    ? 'warning'
                                    : 'neutral'
                              }
                            >
                              {issue.severity}
                            </Badge>
                          </TD>
                          <TD>
                            <p className="font-medium">{issue.title}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{issue.kind}</p>
                          </TD>
                          <TD>
                            <Link
                              to={wikiHref('/wiki', issue.pageId)}
                              className="inline-flex cursor-pointer rounded-lg px-3 py-2 text-primary outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {title(issue.pageId)}
                            </Link>
                          </TD>
                          <TD>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelected(issue)}
                              aria-label={`Review ${issue.title}`}
                            >
                              Review
                            </Button>
                          </TD>
                        </TR>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  <EmptyState
                    title="No matching findings"
                    description="Try another search or choose a different issue category."
                    action={
                      <Button
                        variant="outline"
                        onClick={() => {
                          setQuery('')
                          setCategory('All')
                        }}
                      >
                        Clear filters
                      </Button>
                    }
                  />
                )}
              </TabsContent>
            </Tabs>
          </ContentState>
        </WikiState>
      </div>
      {selected && (
        <SidePanel
          title="Finding details"
          onClose={() => setSelected(undefined)}
          actions={
            <Button asChild>
              <Link to={wikiHref('/wiki/edit', selected.pageId)}>Review page</Link>
            </Button>
          }
        >
          <Badge tone="warning">{selected.kind}</Badge>
          <h3 className="mt-4 text-lg font-semibold">{selected.title}</h3>
          <h4 className="mt-6 text-sm font-semibold">Evidence</h4>
          <p className="mt-2 text-sm text-muted-foreground">{selected.evidence}</p>
          <h4 className="mt-6 text-sm font-semibold">Suggested next step</h4>
          <p className="mt-2 text-sm text-muted-foreground">{selected.suggestion}</p>
          {selected.relatedId && (
            <Button variant="outline" className="mt-4" asChild>
              <Link to={wikiHref('/wiki', selected.relatedId)}>Open supporting source</Link>
            </Button>
          )}
        </SidePanel>
      )}
    </div>
  )
}
