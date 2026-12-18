import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Dang (SCRUM-309)
export function WikiRevisionsPage() {
  return (
    <ScaffoldPage
      title="Revision history"
      description="Compare and restore earlier versions of a page."
      screens={[
        { name: 'Revision list', note: 'ListRow with author and time' },
        { name: 'Diff view', note: 'old and new text side by side; restore button' },
      ]}
      uses={['ListRow', 'Avatar', 'CodeBlock', 'Button', 'Dialog']}
      doc="docs/ui/wiki-graph.md"
    />
  )
}
