import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Tuan (SCRUM-311)
export function VideoPage() {
  return (
    <ScaffoldPage
      title="Video"
      description="Create a short video and play it back."
      screens={[
        { name: 'Create video', note: 'choose source pages and options' },
        { name: 'Progress', note: 'generation steps with Progress and status' },
        { name: 'Playback', note: 'video player area with download' },
      ]}
      uses={['Progress', 'StatusBadge', 'Alert', 'Card', 'Button']}
      doc="docs/ui/account-generation.md"
    />
  )
}
