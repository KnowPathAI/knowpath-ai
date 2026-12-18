import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Minh (SCRUM-307)
export function SourceLibraryPage() {
  return (
    <ScaffoldPage
      title="Source library"
      description="List, filter, preview and delete sources."
      screens={[
        { name: 'Source list', note: 'ListRow or Table with StatusBadge, type, pages, date' },
        { name: 'Filters', note: 'by tag and folder, plus a search box' },
        { name: 'Preview panel', note: 'SidePanel with KeyValue details and the file preview' },
        { name: 'Delete', note: 'confirm in a Dialog, then toast' },
      ]}
      uses={['ListRow', 'Table', 'StatusBadge', 'SearchInput', 'Tabs', 'SidePanel', 'KeyValue', 'Dialog']}
      doc="docs/ui/source-library.md"
    />
  )
}
