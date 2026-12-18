import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Dang (SCRUM-309)
export function WikiEditorPage() {
  return (
    <ScaffoldPage
      title="Wiki editor"
      description="Edit a page in Markdown with live preview."
      screens={[
        { name: 'Editor and preview', note: 'Markdown on the left, MarkdownReader on the right' },
        { name: 'Wikilink suggestions', note: 'popup while typing [[ (use WikiLink for the result)' },
        { name: 'Backlinks', note: 'SidePanel listing pages that link here' },
      ]}
      uses={['EditorHeader', 'EditorColumns', 'Textarea', 'MarkdownReader', 'WikiLink', 'SidePanel']}
      doc="docs/ui/wiki-graph.md"
    />
  )
}
