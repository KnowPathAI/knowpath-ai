import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Tuan (SCRUM-311)
export function PublicWikiPage() {
  return (
    <ScaffoldPage
      title="Public wiki"
      description="Read-only wiki for guests, no sign-in."
      screens={[
        { name: 'Guest reader', note: 'WikiTree on the left, MarkdownReader in the middle, no edit actions' },
        { name: 'Not found or private', note: 'ErrorState when the link is invalid' },
      ]}
      uses={['WikiTree', 'MarkdownReader', 'WikiLink', 'ErrorState', 'Logo']}
      doc="docs/ui/account-generation.md"
    />
  )
}
