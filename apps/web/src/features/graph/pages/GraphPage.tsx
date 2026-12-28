import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Info, Network, SlidersHorizontal } from 'lucide-react'
import { ContentState } from '@/components/shared/content-state'
import { EmptyState } from '@/components/shared/empty-state'
import { SidePanel } from '@/components/shared/side-panel'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Field } from '@/components/ui/field'
import { Tooltip } from '@/components/ui/tooltip'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { KIND_LABEL, KIND_ORDER } from '@/lib/kinds'
import { backlinksTo, linkedDocuments, useWikiDocuments, wikiHref } from '@/mocks/wiki'
import type { PageKind } from '@/types/kb'
import { KnowledgeCanvas } from '../KnowledgeCanvas'
import { graphNeighborhood } from '../graph-data'

export function GraphPage() {
  const pages = useWikiDocuments()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [hidden, setHidden] = useState<PageKind[]>([])
  const [details, setDetails] = useState<string>()
  const center = pages.find((page) => page.id === params.get('page')) ?? pages[0]
  const selected = pages.find((page) => page.id === details)
  const local = params.get('view') === 'local'
  const kinds = KIND_ORDER.filter((kind) => pages.some((page) => page.kind === kind))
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
  return (
    <div className="flex h-full min-h-0 min-w-0 overflow-hidden">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <h1 className="flex items-center gap-2 text-lg font-semibold">
            <Network aria-hidden="true" className="size-5 text-muted-foreground" />
            Knowledge Graph
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Graph scope" className="flex gap-1">
              <Button
                size="sm"
                variant={local ? 'ghost' : 'soft'}
                aria-label="Global view"
                aria-pressed={!local}
                onClick={() => change('view', 'global')}
              >
                Global
              </Button>
              <Button
                size="sm"
                variant={local ? 'soft' : 'ghost'}
                aria-label="Local view"
                aria-pressed={local}
                onClick={() => change('view', 'local')}
              >
                Local
              </Button>
            </div>
            <Popover>
              <Tooltip label="Graph settings">
                <PopoverTrigger asChild>
                  <Button variant="outline" size="icon-sm" aria-label="Graph settings">
                    <SlidersHorizontal aria-hidden="true" />
                  </Button>
                </PopoverTrigger>
              </Tooltip>
              <PopoverContent align="end" className="gap-5">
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
                <fieldset className="grid gap-3">
                  <legend className="mb-3 text-sm font-semibold">Filter by page type</legend>
                  {kinds.map((kind) => (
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
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full"
                        style={{ background: `var(--type-${kind})` }}
                      />
                      <Label htmlFor={`wiki-graph-${kind}`}>
                        {KIND_LABEL[kind]} ({neighborhood.nodes.filter((node) => node.kind === kind).length})
                      </Label>
                    </div>
                  ))}
                </fieldset>
              </PopoverContent>
            </Popover>
            <Tooltip label="Page details">
              <Button variant="ghost" size="icon-sm" aria-label="Page details" onClick={() => setDetails(center.id)}>
                <Info aria-hidden="true" />
              </Button>
            </Tooltip>
          </div>
        </header>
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
          <div className="relative min-h-0 flex-1 overflow-auto">
            {nodes.length ? (
              <KnowledgeCanvas
                nodes={nodes}
                edges={shownEdges}
                center={selected?.id ?? center.id}
                onSelect={(id) => navigate(wikiHref('/wiki', id))}
              />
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
          </div>
          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border bg-background px-4 py-3">
            <div aria-label="Node types" className="flex flex-wrap gap-x-3 gap-y-1">
              {kinds
                .filter((kind) => !hidden.includes(kind))
                .map((kind) => (
                  <span key={kind} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full"
                      style={{ background: `var(--type-${kind})` }}
                    />
                    {KIND_LABEL[kind]}
                  </span>
                ))}
            </div>
            <p role="status" className="text-xs text-muted-foreground">
              {local ? `Local view: ${center.title} and its direct neighbors` : 'Global view'} · {nodes.length} visible
              pages · {shownEdges.length} links
            </p>
            <p className="text-xs text-muted-foreground">
              Drag or use arrow keys to pan · Scroll to zoom ? Select a node to read its wiki page.
            </p>
          </footer>
        </ContentState>
      </div>
      {selected && (
        <SidePanel
          title={selected.title}
          onClose={() => setDetails(undefined)}
          actions={
            <Button asChild>
              <Link to={wikiHref('/wiki', selected.id)}>Read wiki page</Link>
            </Button>
          }
        >
          <Badge tone="info">{selected.kind}</Badge>
          <p className="mt-3 text-sm text-muted-foreground">
            {selected.revisions.length} revisions · {linkedDocuments(selected, pages).length} outgoing links ·{' '}
            {backlinksTo(selected, pages).length} backlinks
          </p>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => {
              change('page', selected.id)
              setDetails(undefined)
            }}
          >
            Focus this page
          </Button>
          {[
            { title: 'Linked pages', items: linkedDocuments(selected, pages) },
            { title: 'Backlinks', items: backlinksTo(selected, pages) },
          ].map((group) => (
            <section key={group.title} className="mt-6">
              <h3 className="mb-3 text-sm font-semibold">{group.title}</h3>
              {group.items.length ? (
                <ul className="grid gap-1">
                  {group.items.map((page) => (
                    <li key={page.id}>
                      <Link
                        className="block rounded-lg px-3 py-2 text-sm text-primary outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring"
                        to={wikiHref('/wiki', page.id)}
                      >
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
