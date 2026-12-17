import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Dang (SCRUM-309)
export function LintReportPage() {
  return (
    <ScaffoldPage
      title="Lint report"
      description="Problems the wiki linter found."
      screens={[
        { name: 'Summary', note: 'counts for contradictions, outdated and orphan pages' },
        { name: 'Issue list', note: 'Table with severity Badge and link to the page' },
      ]}
      uses={['StatCard', 'Table', 'Badge', 'Tabs', 'EmptyState']}
      doc="docs/ui/wiki-graph.md"
    />
  )
}
