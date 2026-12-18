import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Minh (SCRUM-307)
export function SourceSearchPage() {
  return (
    <ScaffoldPage
      title="Search"
      description="Global search across all sources and wiki pages."
      screens={[
        { name: 'Search box', note: 'results update while typing' },
        { name: 'Result list', note: 'title, snippet and source; empty and error states' },
      ]}
      uses={['SearchInput', 'ListRow', 'EmptyState', 'Skeleton']}
      doc="docs/ui/source-library.md"
    />
  )
}
