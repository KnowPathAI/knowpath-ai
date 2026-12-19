import { Link } from 'react-router-dom'
import { SidePanel } from '@/components/shared/side-panel'
import { backlinksTo, linkedDocuments, wikiHref, type WikiDocument } from '@/mocks/wiki'

export function WikiLinksPanel({
  page,
  pages,
  onClose,
}: {
  page: WikiDocument
  pages: WikiDocument[]
  onClose: () => void
}) {
  const groups = [
    { title: 'Linked pages', pages: linkedDocuments(page, pages) },
    { title: 'Backlinks', pages: backlinksTo(page, pages) },
  ]
  return (
    <SidePanel title="Links" onClose={onClose}>
      {groups.map((group) => (
        <section key={group.title} className="mb-6">
          <h3 className="mb-3 text-sm font-semibold">
            {group.title} ({group.pages.length})
          </h3>
          {group.pages.length ? (
            <ul className="grid gap-1">
              {group.pages.map((linked) => (
                <li key={linked.id}>
                  <Link
                    className="block cursor-pointer rounded-lg px-3 py-2 text-sm text-primary outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring"
                    to={wikiHref('/wiki', linked.id)}
                    onClick={onClose}
                  >
                    {linked.title}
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
  )
}
