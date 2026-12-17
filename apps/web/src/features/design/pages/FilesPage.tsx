import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { FilePreview } from '@/components/shared/file-preview'
import { UploadQueueItem } from '@/components/shared/upload-queue-item'
import { JobProgress } from '@/components/shared/job-progress'
import type { ProcessStatus } from '@/components/shared/process-status-badge'
import { SlidePreview } from '@/components/shared/slide-preview'
import { SlideThumbnail } from '@/components/shared/slide-thumbnail'
import { VideoPlayer } from '@/components/shared/video-player'
import { sampleNote } from '@/mocks/ui-kit'
import { Block, DocPage } from './Block'

type Upload = { id: string; name: string; size: number; status: ProcessStatus }
export function FilesPage() {
  const [uploads, setUploads] = useState<Upload[]>([
    { id: 'sample', name: 'Sample lecture.pdf', size: 153600, status: 'failed' },
  ])
  const [preview, setPreview] = useState('ready')
  const [status, setStatus] = useState<ProcessStatus>('running')
  const changeUpload = (id: string, next: ProcessStatus) =>
    setUploads((items) => items.map((item) => (item.id === id ? { ...item, status: next } : item)))
  return (
    <DocPage title="Files & jobs" description="File selection, upload rows, previews and background processing states.">
      <Block title="Dropzone and upload queue">
        <FileDropzone
          accept=".pdf,.md,.txt,image/*"
          maxBytes={5 * 1024 * 1024}
          maxFiles={3}
          onFiles={(files) =>
            setUploads((items) => [
              ...items,
              ...files.map((file) => ({
                id: crypto.randomUUID(),
                name: file.name,
                size: file.size,
                status: 'queued' as const,
              })),
            ])
          }
        />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!uploads.some((item) => item.status === 'queued')}
            onClick={() =>
              setUploads((items) =>
                items.map((item) => (item.status === 'queued' ? { ...item, status: 'running' } : item)),
              )
            }
          >
            Simulate upload
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!uploads.some((item) => item.status === 'running')}
            onClick={() =>
              setUploads((items) =>
                items.map((item) => (item.status === 'running' ? { ...item, status: 'completed' } : item)),
              )
            }
          >
            Finish uploads
          </Button>
        </div>
        <ul className="grid gap-3">
          {uploads.map((item) => (
            <UploadQueueItem
              key={item.id}
              {...item}
              progress={45}
              error={item.status === 'failed' ? 'Sample upload could not finish.' : undefined}
              onRetry={() => changeUpload(item.id, 'queued')}
              onCancel={() => changeUpload(item.id, 'cancelled')}
              onRemove={() => setUploads((items) => items.filter((upload) => upload.id !== item.id))}
            />
          ))}
        </ul>
      </Block>
      <Block title="File preview">
        <Select value={preview} onValueChange={setPreview}>
          <SelectTrigger aria-label="Preview state" className="max-w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {['ready', 'loading', 'error', 'unsupported'].map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FilePreview
          name="Regularization.md"
          kind={preview === 'unsupported' ? 'unsupported' : 'text'}
          text={sampleNote}
          loading={preview === 'loading'}
          error={preview === 'error' ? 'This is a sample preview error.' : undefined}
          onRetry={() => setPreview('ready')}
        />
      </Block>
      <Block title="Background jobs">
        <Select value={status} onValueChange={(value) => setStatus(value as ProcessStatus)}>
          <SelectTrigger aria-label="Job state" className="max-w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {['queued', 'running', 'completed', 'failed', 'cancelled'].map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <JobProgress
          title="Generate slide deck"
          status={status}
          progress={status === 'queued' ? undefined : 45}
          steps={[
            { id: 'read', label: 'Read sources', status: 'completed' },
            { id: 'generate', label: 'Generate content', status },
            { id: 'export', label: 'Export deck', status: status === 'completed' ? 'completed' : 'queued' },
          ]}
          error={status === 'failed' ? 'The sample job failed.' : undefined}
          actions={
            status === 'failed' ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setStatus('running')}>
                Retry job
              </Button>
            ) : undefined
          }
        />
        <JobProgress title="Indexing sources" status="running" />
      </Block>
      <Block title="Slides and video">
        <div className="grid gap-4 lg:grid-cols-[176px_minmax(0,1fr)]">
          <div className="grid grid-cols-2 gap-1 lg:flex lg:flex-col">
            <SlideThumbnail index={1} title="Overfitting" selected onSelect={() => undefined} />
            <SlideThumbnail index={2} title="Regularization" onSelect={() => undefined} />
          </div>
          <SlidePreview
            index={1}
            total={8}
            title="Overfitting and generalization"
            bullets={[
              'A model that memorizes training data fails on new data',
              'The goal is low error on unseen examples',
            ]}
            citations={[1, 2]}
          />
        </div>
        <VideoPlayer
          title="Sample lecture"
          durationSec={12}
          cues={[{ start: 0, end: 12, text: 'A sample subtitle line.' }]}
        />
      </Block>
    </DocPage>
  )
}
