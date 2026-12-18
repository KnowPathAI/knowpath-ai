import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Minh (SCRUM-307)
export function SourceUploadPage() {
  return (
    <ScaffoldPage
      title="Upload sources"
      description="Add files in several formats and watch processing status."
      screens={[
        { name: 'Drop zone', note: 'multi-format upload (write a shared Dropzone in components/shared)' },
        {
          name: 'Upload queue',
          note: 'one row per file with Progress and StatusBadge: pending, parsing, ready, failed',
        },
        { name: 'Open preview', note: 'click a ready file to open its preview' },
      ]}
      uses={['Progress', 'StatusBadge', 'ListRow', 'Alert', 'Button']}
      doc="docs/ui/source-library.md"
    />
  )
}
