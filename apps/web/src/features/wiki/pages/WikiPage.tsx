import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EditorHeader } from '@/components/shared/editor-header'
import { WikiTree } from '@/components/shared/wiki-tree'
import { ResponsiveSidebar } from '@/components/shared/responsive-sidebar'
import { Alert } from '@/components/ui/alert'
import { useWikiDocuments, wikiHref } from '@/mocks/wiki'
import { WikiContent } from '../WikiContent'
import { WikiLinksPanel } from '../WikiLinksPanel'
import { WikiState } from '../WikiState'

export function WikiPage() {
  const pages = useWikiDocuments()
  const [params, setParams] = useSearchParams()
  const [linksOpen, setLinksOpen] = useState(false)
  const page = pages.find((item) => item.id === (params.get('page') ?? 'overfitting'))
  return (
    <div className="flex h-full flex-col xl:flex-row">
      <ResponsiveSidebar title="Wiki pages">
        <WikiTree pages={pages} activeId={page?.id} onSelect={(id) => setParams({ page: id })} />
      </ResponsiveSidebar>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <EditorHeader
          title={page?.title ?? 'Wiki page'}
          status="Sample workspace · changes last until reload"
          actions={
            <>
              <Button variant="outline" asChild>
                <Link to="/wiki/lint">Lint report</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to={wikiHref('/graph', page?.id ?? 'overfitting')}>Graph</Link>
              </Button>
              {page && (
                <>
                  <Button variant="outline" asChild>
                    <Link to={wikiHref('/wiki/revisions', page.id)}>History</Link>
                  </Button>
                  <Button variant="outline" onClick={() => setLinksOpen(true)}>
                    Links
                  </Button>
                  <Button asChild>
                    <Link to={wikiHref('/wiki/edit', page.id)}>Edit page</Link>
                  </Button>
                </>
              )}
            </>
          }
        />
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <WikiState>
            {page ? (
              <div className="grid w-full min-w-0 gap-4 [&_article]:mx-0 [&_article]:max-w-none [&_article>:first-child]:mt-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="info">{page.kind}</Badge>
                  <Badge>{page.revisions.length} revisions</Badge>
                  <span className="text-xs text-muted-foreground">Latest: {page.revisions[0].summary}</span>
                </div>
                <WikiContent content={page.content} pages={pages} />
              </div>
            ) : (
              <Alert tone="danger" title="Page not found">
                Select another page from Wiki pages.
              </Alert>
            )}
          </WikiState>
        </div>
      </div>
      {linksOpen && page && <WikiLinksPanel page={page} pages={pages} onClose={() => setLinksOpen(false)} />}
    </div>
  )
}
