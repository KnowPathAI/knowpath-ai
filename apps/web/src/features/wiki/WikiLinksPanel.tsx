import { useNavigate } from 'react-router-dom'
import { SidePanel } from '@/components/shared/side-panel'
import { WikiLink } from '@/components/shared/wiki-link'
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
  const navigate = useNavigate()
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
            <ul className="grid gap-3">
              {group.pages.map((linked) => (
                <li key={linked.id}>
                  <WikiLink
                    onClick={() => {
                      onClose()
                      navigate(wikiHref('/wiki', linked.id))
                    }}
                  >
                    {linked.title}
                  </WikiLink>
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
