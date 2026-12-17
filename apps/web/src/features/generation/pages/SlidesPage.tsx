import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Tuan (SCRUM-311)
export function SlidesPage() {
  return (
    <ScaffoldPage
      title="Slide deck"
      description="Create a slide deck from wiki pages."
      screens={[
        { name: 'Choose pages', note: 'pick wiki pages as the source of the deck' },
        { name: 'Preview', note: 'slide thumbnails and a large preview' },
        { name: 'Export', note: 'export action with progress and result' },
      ]}
      uses={['WikiTree', 'ListRow', 'Checkbox', 'Progress', 'Button', 'Dialog']}
      doc="docs/ui/account-generation.md"
    />
  )
}
