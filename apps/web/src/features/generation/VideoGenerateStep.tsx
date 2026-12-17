import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { JobProgress } from '@/components/shared/job-progress'
import { PageHeader } from '@/components/shared/page-header'
import { jobSteps, useMockJob } from '@/hooks/use-mock-job'

const STEPS = ['Narrate each slide', 'Create subtitles', 'Render video', 'Upload']

// Mock only: `?state=job-failed` makes text-to-speech fail once.
export function VideoGenerateStep({
  deckTitle,
  onDone,
  onBack,
}: {
  deckTitle: string
  onDone: () => void
  onBack: () => void
}) {
  const [params, setParams] = useSearchParams()
  const failing = params.get('state') === 'job-failed'
  const job = useMockJob(7000, failing ? 40 : undefined)
  const { start } = job

  useEffect(() => {
    start()
  }, [failing, start])

  useEffect(() => {
    if (job.status !== 'completed') return
    const timer = setTimeout(onDone, 700)
    return () => clearTimeout(timer)
  }, [job.status, onDone])

  return (
    <div className="mx-auto grid max-w-[720px] grid-cols-1 gap-8 p-4 sm:p-8">
      <PageHeader
        title="Rendering your video"
        description={`“${deckTitle}”. You can leave this page, we keep going.`}
      />
      {job.status === 'running' && job.progress > 15 && job.progress < 35 && (
        <Alert tone="warning" title="Retrying narration">
          The voice service was slow on slide 3. Retrying once.
        </Alert>
      )}
      <JobProgress
        title="Video lecture"
        status={job.status === 'idle' ? 'queued' : job.status}
        progress={job.progress}
        steps={jobSteps(STEPS, job.progress, job.status)}
        error={
          job.status === 'failed'
            ? 'Text-to-speech failed for slide 4 after 3 tries. Nothing was charged, try again.'
            : undefined
        }
        actions={
          job.status === 'failed' ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (failing) setParams({}, { replace: true })
                  else start()
                }}
              >
                Try again
              </Button>
              <Button variant="ghost" size="sm" onClick={onBack}>
                Change options
              </Button>
            </>
          ) : job.status === 'running' ? (
            <Button variant="outline" size="sm" onClick={onBack}>
              Cancel
            </Button>
          ) : undefined
        }
      />
    </div>
  )
}
