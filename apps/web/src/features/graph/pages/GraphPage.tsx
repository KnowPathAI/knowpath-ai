import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { ContentState } from '@/components/shared/content-state'
import { EmptyState } from '@/components/shared/empty-state'
import { SidePanel } from '@/components/shared/side-panel'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Field } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { KIND_LABEL, KIND_ORDER } from '@/lib/kinds'
import { backlinksTo, linkedDocuments, useWikiDocuments, wikiHref } from '@/mocks/wiki'
import type { PageKind } from '@/types/kb'
import { KnowledgeCanvas } from '../KnowledgeCanvas'
import { graphNeighborhood } from '../graph-data'

export function GraphPage() {
  const pages = useWikiDocuments()
  const [params, setParams] = useSearchParams()
  const [hidden, setHidden] = useState<PageKind[]>([])
  const [details, setDetails] = useState(false)
  const center = pages.find((page) => page.id === params.get('page')) ?? pages[0]
  const local = params.get('view') === 'local'
  const edges = pages.flatMap((page) =>
    linkedDocuments(page, pages).map((target) => ({ source: page.id, target: target.id })),
  )
  const neighborhood = graphNeighborhood(pages, edges, center.id, local)
  const nodes = neighborhood.nodes.filter((node) => !hidden.includes(node.kind))
  const ids = new Set(nodes.map((node) => node.id))
  const shownEdges = neighborhood.edges.filter((edge) => ids.has(edge.source) && ids.has(edge.target))
  const change = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    next.set(key, value)
    setParams(next)
  }
  const linked = linkedDocuments(center, pages)
  const backlinks = backlinksTo(center, pages)
  return (
    <div className="flex min-h-full flex-col xl:flex-row">
      <div className="grid min-w-0 flex-1 content-start gap-4 p-4 sm:p-8">
        <PageHeader
          title="Knowledge Graph"
          description="Explore connections between wiki pages and their sources."
          actions={
            <>
              <Button variant="outline" asChild>
                <Link to="/wiki/lint">Lint report</Link>
              </Button>
              <Button asChild>
                <Link to={wikiHref('/wiki', center.id)}>Open page</Link>
              </Button>
            </>
          }
        />
        <ContentState
          state={params.get('state')}
          emptyTitle="No connections yet"
          emptyDescription="Add sources and link wiki pages to build your graph."
          onRetry={() => {
            const next = new URLSearchParams(params)
            next.delete('state')
            setParams(next, { replace: true })
          }}
        >
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-full sm:w-64">
              <Field label="Focus page">
                <Select value={center.id} onValueChange={(id) => change('page', id)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {pages.map((page) => (
                      <SelectItem key={page.id} value={page.id}>
                        {page.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <div role="group" aria-label="Graph scope" className="flex gap-2">
              <Button
                variant={local ? 'outline' : 'soft'}
                aria-pressed={!local}
                onClick={() => change('view', 'global')}
              >
                Global view
              </Button>
              <Button variant={local ? 'soft' : 'outline'} aria-pressed={local} onClick={() => change('view', 'local')}>
                Local view
              </Button>
            </div>
            <Button variant="outline" onClick={() => setDetails(true)}>
              Page details
            </Button>
          </div>
          <fieldset className="flex flex-wrap gap-4 rounded-xl border border-border p-4">
            <legend className="px-2 text-xs font-medium text-muted-foreground">Filter and legend</legend>
            {KIND_ORDER.filter((kind) => pages.some((page) => page.kind === kind)).map((kind) => (
              <div key={kind} className="flex items-center gap-2">
                <Checkbox
                  id={`wiki-graph-${kind}`}
                  checked={!hidden.includes(kind)}
                  onCheckedChange={() =>
                    setHidden((value) =>
                      value.includes(kind) ? value.filter((item) => item !== kind) : [...value, kind],
                    )
                  }
                />
                <span className="size-3 rounded-full" style={{ background: `var(--type-${kind})` }} />
                <Label htmlFor={`wiki-graph-${kind}`}>
                  {KIND_LABEL[kind]} ({neighborhood.nodes.filter((node) => node.kind === kind).length})
                </Label>
              </div>
            ))}
          </fieldset>
          <p role="status" className="text-sm text-muted-foreground">
            {local ? `Local view: ${center.title} and its direct neighbors` : 'Global view: all wiki pages and sources'}{' '}
            · {nodes.length} visible pages
          </p>
          {nodes.length ? (
            <KnowledgeCanvas nodes={nodes} edges={shownEdges} center={center.id} />
          ) : (
            <EmptyState
              title="No pages match these filters"
              description="Enable a page type to show its connections."
              action={
                <Button variant="outline" onClick={() => setHidden([])}>
                  Reset filters
                </Button>
              }
            />
          )}
        </ContentState>
      </div>
      {details && (
        <SidePanel
          title={center.title}
          onClose={() => setDetails(false)}
          actions={
            <Button variant="outline" asChild>
              <Link to={wikiHref('/wiki', center.id)}>Read wiki page</Link>
            </Button>
          }
        >
          <Badge tone="info">{center.kind}</Badge>
          <p className="mt-3 text-sm text-muted-foreground">
            {center.revisions.length} revisions · {linked.length} outgoing links · {backlinks.length} backlinks
          </p>
          {[
            { title: 'Linked pages', items: linked },
            { title: 'Backlinks', items: backlinks },
          ].map((group) => (
            <section key={group.title} className="mt-6">
              <h3 className="mb-3 text-sm font-semibold">{group.title}</h3>
              {group.items.length ? (
                <ul className="grid gap-3">
                  {group.items.map((page) => (
                    <li key={page.id}>
                      <Link className="text-sm text-primary hover:underline" to={wikiHref('/wiki', page.id)}>
                        {page.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No {group.title.toLowerCase()} yet.</p>
              )}
            </section>
          ))}
        </SidePanel>
      )}
    </div>
  )
}
