import { useState } from 'react'
import { History, Link2, Network, ScanSearch, Pencil, MoreVertical, BookOpen } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { Tooltip } from '@/components/ui/tooltip'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EditorHeader } from '@/components/shared/editor-header'
import { WikiWorkspaceTree } from '../WikiWorkspaceTree'
import { ResponsiveSidebar } from '@/components/shared/responsive-sidebar'
import { WikiBreadcrumb } from '../WikiBreadcrumb'
import { Alert } from '@/components/ui/alert'
import { useWikiDocuments, useWikiFolders, wikiHref } from '@/mocks/wiki'
import { WikiContent } from '../WikiContent'
import { WikiLinksPanel } from '../WikiLinksPanel'
import { WikiState } from '../WikiState'

export function WikiPage() {
  const pages = useWikiDocuments()
  const folders = useWikiFolders()
  const [params, setParams] = useSearchParams()
  const [linksOpen, setLinksOpen] = useState(false)
  const folder = folders.find((item) => item.id === params.get('folder'))
  const page = folder ? undefined : pages.find((item) => item.id === (params.get('page') ?? 'overfitting'))
  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden xl:flex-row">
      <ResponsiveSidebar title="Wiki pages">
        <WikiWorkspaceTree
          pages={pages}
          activeId={page?.id}
          folderId={folder?.id}
          onSelect={(id) => setParams({ page: id })}
          onFolder={(id) => setParams({ folder: id })}
        />
      </ResponsiveSidebar>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <EditorHeader
          title={folder ? folder.title : (page?.title ?? 'Wiki')}
          navigation={<WikiBreadcrumb page={page} folder={folder} />}
          actions={
            <>
              <DropdownMenu>
                <Tooltip label="More page actions">
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="More page actions">
                      <MoreVertical aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                </Tooltip>
                <DropdownMenuContent aria-label="Page actions">
                  <DropdownMenuItem asChild>
                    <Link to={wikiHref('/graph', page?.id ?? 'overfitting')}>
                      <Network aria-hidden="true" />
                      Graph
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/wiki/lint">
                      <ScanSearch aria-hidden="true" />
                      Lint report
                    </Link>
                  </DropdownMenuItem>
                  {page && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to={wikiHref('/wiki/revisions', page.id)}>
                          <History aria-hidden="true" />
                          History
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setLinksOpen(true)}>
                        <Link2 aria-hidden="true" />
                        Links
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              {page && (
                <>
                  <div role="group" aria-label="Page mode" className="flex items-center gap-1">
                    <Tooltip label="Reading mode">
                      <Button variant="soft" size="icon" aria-label="Reading mode" aria-pressed="true">
                        <BookOpen aria-hidden="true" />
                      </Button>
                    </Tooltip>
                    <Tooltip label="Edit page">
                      <Button size="icon" asChild>
                        <Link aria-label="Edit page" to={wikiHref('/wiki/edit', page.id)}>
                          <Pencil aria-hidden="true" />
                        </Link>
                      </Button>
                    </Tooltip>
                  </div>
                </>
              )}
            </>
          }
        />
        <div className="min-h-0 flex-1 overflow-auto px-5 py-8 sm:px-10 sm:py-10 lg:px-12">
          <WikiState>
            {folder ? (
              <section className="mx-auto grid max-w-[75ch] gap-4 [overflow-wrap:anywhere]">
                <h2 className="text-2xl font-semibold">{folder.title}</h2>
                <ul className="grid gap-1">
                  {pages
                    .filter((item) => (item.folderId ?? item.kind) === folder.id)
                    .map((item) => (
                      <li key={item.id}>
                        <Link
                          className="block rounded-lg px-3 py-2 text-sm outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring"
                          to={wikiHref('/wiki', item.id)}
                        >
                          {item.title}
                        </Link>
                      </li>
                    ))}
                </ul>
              </section>
            ) : page ? (
              <div className="mx-auto grid w-full min-w-0 max-w-[75ch] gap-8 [overflow-wrap:anywhere] [&_article]:mx-0 [&_article]:max-w-none [&_article>:first-child]:mt-0">
                <header className="grid gap-4 border-b border-border pb-6">
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{page.title}</h2>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge tone="info">{page.kind}</Badge>
                    <span>{page.revisions.length} revisions</span>
                    <span>· Updated by {page.revisions[0].author}</span>
                    <time dateTime={page.revisions[0].date}>
                      {new Date(page.revisions[0].date).toLocaleDateString('en-GB')}
                    </time>
                  </div>
                  <p className="text-sm text-muted-foreground">{page.revisions[0].summary}</p>
                </header>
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
