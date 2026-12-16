import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'

// Empty shell. The sources owner builds the list and detail here from the shared components.
export function SourcesPage() {
  return (
    <div className="flex h-full flex-col gap-6 p-8">
      <PageHeader title="Sources" description="Documents of this workspace." />
      <div className="flex-1 rounded-2xl border border-dashed border-border">
        <EmptyState
          title="Sources go here"
          description="Build this page from ListRow, StatusBadge, KeyValue, SearchInput and Tabs."
        />
      </div>
    </div>
  )
}
