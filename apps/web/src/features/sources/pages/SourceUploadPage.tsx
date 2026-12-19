import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Alert } from '@/components/ui/alert'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { ProcessStatusBadge } from '@/components/shared/process-status-badge'
import { useLoadState } from '../use-load-state'
import { folders, tags } from '@/mocks/sources'
import { useLibrary, phases } from '../library'
import { SourceFilter } from '../SourceFilter'
export function SourceUploadPage() {
  const { items, add, remove, retry, preview } = useLibrary()
  const [params] = useSearchParams()
  const [folder, setFolder] = useState(folders[0])
  const [tag, setTag] = useState(tags[0])
  const [error, setError] = useState('')
  const { loading, error: loadError, onRetry } = useLoadState()
  const queue = items.filter((item) => item.uploaded)
  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 p-4 sm:p-8">
      <PageHeader
        title="Upload sources"
        description="Files stay in this browser until you leave Sources."
        actions={
          <Button asChild variant="outline">
            <Link to="/sources">View library</Link>
          </Button>
        }
      />
      <div className="flex flex-wrap gap-4">
        <Field label="Folder">
          <SourceFilter label="Folder" value={folder} onChange={setFolder} options={folders} />
        </Field>
        <Field label="Tag">
          <SourceFilter label="Tag" value={tag} onChange={setTag} options={tags} />
        </Field>
      </div>
      <FileDropzone
        accept=".pdf,.md,.txt,.mp3,.mp4,.jpg,.jpeg,.png"
        maxBytes={50 * 1024 * 1024}
        maxFiles={10}
        description="Drop PDF, Markdown, TXT, MP3, MP4, JPG or PNG files here."
        disabled={loading || !!loadError}
        onFiles={(files) => {
          setError(files.some((file) => !file.size) ? 'Empty files cannot be indexed. Choose a file with content.' : '')
          add(
            files.filter((file) => file.size > 0),
            folder,
            tag,
            params.get('state') === 'fail-upload',
          )
        }}
      />
      {error && <Alert tone="danger">{error}</Alert>}
      <h2 className="text-lg font-semibold">Upload queue ({queue.length})</h2>
      {loading ? (
        <Skeleton className="h-24" role="status" aria-label="Loading uploads" />
      ) : loadError ? (
        <Alert tone="danger">
          {loadError}{' '}
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        </Alert>
      ) : !queue.length ? (
        <EmptyState title="No uploads yet" description="Add files to track processing and open a preview." />
      ) : (
        <ul className="grid gap-3">
          {queue.map((item) => (
            <li key={item.id} className="grid min-w-0 gap-3 rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1 basis-40">
                  <p className="text-sm font-medium break-all">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {Math.ceil((item.file?.size ?? 0) / 1024)} KB · {item.folder} · {item.tag}
                  </p>
                </div>
                <ProcessStatusBadge status={phases[item.status]} label={item.status} />
                {item.status === 'INDEXED' ? (
                  <Button size="sm" variant="outline" onClick={() => preview(item)}>
                    Preview
                  </Button>
                ) : item.status === 'FAILED' ? (
                  <Button size="sm" variant="outline" onClick={() => retry(item)}>
                    Retry
                  </Button>
                ) : null}
                <Button size="sm" variant="ghost" onClick={() => remove(item)}>
                  {item.status === 'PENDING' || item.status === 'PARSING' ? 'Cancel' : 'Delete'}
                </Button>
              </div>
              {item.status === 'PARSING' && <Progress value={null} aria-label={`Parsing ${item.name}`} />}
              {item.status === 'FAILED' && (
                <Alert tone="danger">This file could not be read. Retry or choose another file.</Alert>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
