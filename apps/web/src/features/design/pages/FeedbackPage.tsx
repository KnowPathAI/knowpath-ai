import { Pencil, SearchX, ServerCrash } from 'lucide-react'
import { toast } from 'sonner'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Icon } from '@/components/ui/icon'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip } from '@/components/ui/tooltip'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Block, DocPage } from './Block'
import { useState } from 'react'
import { ContentState } from '@/components/shared/content-state'

export function FeedbackPage() {
  const [contentState, setContentState] = useState<string | null>('loading')
  return (
    <DocPage title="Feedback" description="Telling the user what happened or what to do next.">
      <Block title="Content states">
        <div className="flex flex-wrap gap-2">
          {['ready', 'loading', 'empty', 'error'].map((state) => (
            <Button
              key={state}
              variant="outline"
              aria-pressed={contentState === state}
              onClick={() => setContentState(state)}
            >
              {state}
            </Button>
          ))}
        </div>
        <ContentState
          state={contentState}
          emptyTitle="No content yet"
          emptyDescription="Add a source to get started."
          onRetry={() => setContentState('ready')}
        >
          <p>Content is ready.</p>
        </ContentState>
      </Block>
      <Block title="Alert">
        <div className="grid max-w-xl gap-3">
          <Alert tone="info" title="Heads up">
            Sources are indexed in the background.
          </Alert>
          <Alert tone="success" title="Imported">
            3 sources are ready.
          </Alert>
          <Alert tone="warning" title="Slow import">
            Large PDFs can take a few minutes.
          </Alert>
          <Alert tone="danger" title="Failed">
            The file could not be parsed.
          </Alert>
        </div>
      </Block>
      <Block title="Progress and skeleton">
        <div className="grid max-w-xl gap-4">
          <Progress value={62} aria-label="Progress" />
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="grid flex-1 gap-2">
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        </div>
      </Block>
      <Block title="Toast, dialog, tooltip">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={() => toast.success('Source imported', { description: 'lecture-03.pdf is ready.' })}
          >
            Success toast
          </Button>
          <Button
            variant="outline"
            onClick={() => toast.error('Import failed', { description: 'Unsupported file type.' })}
          >
            Error toast
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ink">Open dialog</Button>
            </DialogTrigger>
            <DialogContent
              title="Delete source?"
              description="This removes the file and its wiki links. This cannot be undone."
            >
              <div className="flex justify-end gap-2">
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button variant="danger">Delete</Button>
              </div>
            </DialogContent>
          </Dialog>
          <Tooltip label="Edit page">
            <Button variant="outline" size="icon-sm" aria-label="Edit">
              <Icon icon={Pencil} />
            </Button>
          </Tooltip>
        </div>
      </Block>
      <Block title="Empty state">
        <div className="rounded-2xl border border-border">
          <EmptyState
            title="No prompts yet"
            description="Create your first prompt to reuse it in chat."
            action={<Button>Add prompt</Button>}
          />
        </div>
      </Block>
      <Block title="Error state (404, 500)">
        <div className="grid gap-4 lg:grid-cols-2">
          {[
            { code: '404', title: 'Page not found', text: 'The link is broken or the page moved.', icon: SearchX },
            {
              code: '500',
              title: 'Something went wrong',
              text: 'We could not load this. Try again.',
              icon: ServerCrash,
            },
          ].map((e) => (
            <div key={e.code} className="rounded-2xl border border-border">
              <ErrorState
                compact
                code={e.code}
                title={e.title}
                text={e.text}
                icon={<Icon icon={e.icon} size="lg" />}
                actions={<Button size="sm">Back home</Button>}
              />
            </div>
          ))}
        </div>
      </Block>
    </DocPage>
  )
}
