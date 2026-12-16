import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Khoa (SCRUM-310)
export function FeynmanPage() {
  return (
    <ScaffoldPage
      title="Feynman"
      description="Explain a concept in your own words and get feedback."
      screens={[
        { name: 'Explain box', note: 'Textarea with the concept to explain' },
        { name: 'Feedback', note: 'gaps found, with links to wiki pages (WikiLink, Callout)' },
      ]}
      uses={['Textarea', 'Callout', 'WikiLink', 'Button']}
      doc="docs/ui/study-space.md"
    />
  )
}
