import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { Icon } from '@/components/ui/icon'
import { Callout } from '@/components/shared/callout'
import { MarkdownReader } from '@/components/shared/markdown-reader'
import { WikiLink } from '@/components/shared/wiki-link'
import { SidePanel } from '@/components/shared/side-panel'
import { WikiTree } from '@/components/shared/wiki-tree'
import { ResponsiveSidebar } from '@/components/shared/responsive-sidebar'
import { Button } from '@/components/ui/button'
import { backlinksOf, wikiPages } from '@/mocks/kb'

const byId = (id: string) => wikiPages.find((p) => p.id === id)

export function WikiPage() {
  const [tabs, setTabs] = useState(['overfitting', 'regularization'])
  const [active, setActive] = useState('overfitting')
  const [linksOpen, setLinksOpen] = useState(false)
  const page = byId(active)!
  const open = (id: string) => {
    setTabs((t) => (t.includes(id) ? t : [...t, id]))
    setActive(id)
  }
  const close = (id: string) => {
    const next = tabs.filter((t) => t !== id)
    setTabs(next)
    if (active === id && next.length) setActive(next[next.length - 1])
  }
  const link = (id: string) => <WikiLink onClick={() => open(id)}>[[{byId(id)?.title ?? id}]]</WikiLink>
  return (
    <div className="flex h-full flex-col bg-background text-foreground xl:flex-row">
      <ResponsiveSidebar title="Wiki pages">
        <WikiTree pages={wikiPages} activeId={active} onSelect={open} />
      </ResponsiveSidebar>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex justify-end border-b border-border p-2">
          <Button variant="outline" size="sm" onClick={() => setLinksOpen(true)}>
            Links
          </Button>
        </div>
        <div
          role="tablist"
          className="flex shrink-0 items-end gap-1 overflow-x-auto border-b border-border bg-rail px-2 pt-2"
        >
          {tabs.map((id) => (
            <div
              key={id}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-t-lg px-3 py-2 text-sm',
                id === active ? 'bg-background font-medium' : 'text-muted-foreground hover:bg-selected/50',
              )}
            >
              <button
                type="button"
                role="tab"
                aria-selected={id === active}
                onClick={() => setActive(id)}
                className="outline-none"
              >
                {byId(id)?.title}
              </button>
              <button
                type="button"
                onClick={() => close(id)}
                aria-label="Close tab"
                className="rounded-sm outline-none hover:bg-selected"
              >
                <Icon icon={X} className="size-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            aria-label="New page"
            className="mb-1 rounded-lg p-1.5 text-muted-foreground outline-none hover:bg-selected"
          >
            <Icon icon={Plus} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <MarkdownReader key={page.id}>
            <Badge tone="info">{page.kind}</Badge>
            <h1 className="mt-3">{page.title}</h1>
            <p>
              {page.title} is a {page.kind} in this workspace. It links to {page.links.length} other pages and is
              mentioned in {backlinksOf(page.id).length}.
            </p>
            <h2>Related pages</h2>
            <ul>
              {page.links.map((id) => (
                <li key={id}>{link(id)}</li>
              ))}
            </ul>
            <Callout>This text is sample content. Real pages are generated from your sources.</Callout>
          </MarkdownReader>
        </div>
      </div>
      {linksOpen && (
        <SidePanel title="Links" onClose={() => setLinksOpen(false)}>
          <h3 className="mt-1 mb-2 text-xs font-medium text-muted-foreground">
            Mentioned in ({backlinksOf(active).length})
          </h3>
          <ul className="space-y-1">
            {backlinksOf(active).map((b) => (
              <li key={b.id}>
                <button
                  type="button"
                  onClick={() => open(b.id)}
                  className="w-full rounded-lg px-2 py-1.5 text-left text-sm outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40"
                >
                  {b.title}
                </button>
              </li>
            ))}
          </ul>
        </SidePanel>
      )}
    </div>
  )
}
