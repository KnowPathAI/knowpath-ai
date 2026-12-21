import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Khoa (SCRUM-310)
export function MemoryPage() {
  return (
    <ScaffoldPage
      title="Learner memory"
      description="What the system remembers about the learner."
      screens={[
        { name: 'Memory list', note: 'view items as ListRow' },
        { name: 'Edit and delete', note: 'edit in a Dialog; delete with confirm' },
      ]}
      uses={['ListRow', 'Dialog', 'Field', 'Input', 'EmptyState']}
      doc="docs/ui/study-space.md"
    />
  )
}
