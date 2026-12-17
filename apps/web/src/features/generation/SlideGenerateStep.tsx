import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { JobProgress } from '@/components/shared/job-progress'
import { PageHeader } from '@/components/shared/page-header'
import { jobSteps, useMockJob } from '@/hooks/use-mock-job'

const STEPS = ['Collect wiki content', 'Draft slides and notes', 'Verify citations', 'Build PPTX and PDF']

// Mock only: `?state=job-failed` makes the citation check fail once.
export function SlideGenerateStep({
  pageCount,
  slideCount,
  onDone,
  onBack,
}: {
  pageCount: number
  slideCount: number
  onDone: () => void
  onBack: () => void
}) {
  const [params, setParams] = useSearchParams()
  const failing = params.get('state') === 'job-failed'
  const job = useMockJob(5200, failing ? 62 : undefined)
  const { start } = job

  // Runs when the step opens, and again when a retry clears the failing flag.
  useEffect(() => {
    start()
  }, [failing, start])

  useEffect(() => {
    if (job.status !== 'completed') return
    const timer = setTimeout(onDone, 700)
    return () => clearTimeout(timer)
  }, [job.status, onDone])

  const retry = () => {
    if (failing) setParams({}, { replace: true })
    else job.start()
  }

  return (
    <div className="mx-auto grid max-w-[720px] grid-cols-1 gap-8 p-4 sm:p-8">
      <PageHeader
        title="Generating your deck"
        description={`${slideCount} slides from ${pageCount} wiki ${pageCount === 1 ? 'page' : 'pages'}. This usually takes under a minute.`}
      />
      <JobProgress
        title="Slide deck"
        status={job.status === 'idle' ? 'queued' : job.status}
        progress={job.progress}
        steps={jobSteps(STEPS, job.progress, job.status)}
        error={
          job.status === 'failed'
            ? 'Citation check failed: slide 5 has a claim that no selected page supports. Try again or change the pages.'
            : undefined
        }
        actions={
          job.status === 'failed' ? (
            <>
              <Button variant="outline" size="sm" onClick={retry}>
                Try again
              </Button>
              <Button variant="ghost" size="sm" onClick={onBack}>
                Change pages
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
