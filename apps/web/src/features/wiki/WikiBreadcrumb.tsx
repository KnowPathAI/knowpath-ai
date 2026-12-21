import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { KIND_LABEL } from '@/lib/kinds'
import { wikiHref, type WikiDocument } from '@/mocks/wiki'
import type { PageKind } from '@/types/kb'

export function WikiBreadcrumb({ page, folder }: { page?: WikiDocument; folder?: PageKind }) {
  const navigate = useNavigate()
  const kind = folder ?? page?.kind
  const FolderTitle = folder ? 'h1' : 'span'
  const linkClass =
    'min-w-0 truncate rounded px-1 py-1 text-sm outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring'
  return (
    <div className="flex min-w-0 items-center gap-2">
      <div role="group" aria-label="Navigation history" className="flex shrink-0 gap-1">
        <Tooltip label="Go back">
          <Button variant="ghost" size="icon-sm" aria-label="Go back" onClick={() => navigate(-1)}>
            <ArrowLeft aria-hidden="true" />
          </Button>
        </Tooltip>
        <Tooltip label="Go forward">
          <Button variant="ghost" size="icon-sm" aria-label="Go forward" onClick={() => navigate(1)}>
            <ArrowRight aria-hidden="true" />
          </Button>
        </Tooltip>
      </div>
      <nav aria-label="Wiki breadcrumb" className="min-w-0">
        <ol className="flex min-w-0 items-center gap-1">
          {kind && (
            <li className="min-w-0">
              <Link className={linkClass} to={`/wiki?folder=${kind}`} aria-current={folder ? 'page' : undefined}>
                <FolderTitle>{KIND_LABEL[kind]}</FolderTitle>
              </Link>
            </li>
          )}
          {page && (
            <>
              <ChevronRight aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
              <li className="min-w-0">
                <Link className={linkClass} to={wikiHref('/wiki', page.id)} aria-current="page">
                  <h1 className="truncate font-medium">{page.title}</h1>
                </Link>
              </li>
            </>
          )}
          {!kind && (
            <li>
              <h1>Wiki</h1>
            </li>
          )}
        </ol>
      </nav>
    </div>
  )
}
