import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Khoa (SCRUM-310)
export function RoadmapPage() {
  return (
    <ScaffoldPage
      title="Roadmap"
      description="Learning path with locked and unlocked steps."
      screens={[
        { name: 'Choose a path', note: 'pick a roadmap to start' },
        { name: 'Step list', note: 'locked and unlocked steps; finishing a quiz unlocks the next one' },
      ]}
      uses={['Card', 'Badge', 'Progress', 'Button']}
      doc="docs/ui/study-space.md"
    />
  )
}
