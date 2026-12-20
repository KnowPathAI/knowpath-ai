import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, Clock } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { jobSteps, useMockJob } from '@/hooks/use-mock-job'
import { deckSlides } from '@/mocks/account-generation'
import { cn } from 'cn'
import { BuildHeader } from './BuildHeader'
import { SlideCanvas } from './SlideCanvas'
import { StepPipeline } from './StepPipeline'

const STEPS = ['Read wiki', 'Draft slides', 'Check sources', 'Build files']
// Slides are drawn while the job is in its first half.
const DRAFT_UNTIL = 50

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
  const { start, progress, status } = job

  // Runs when the step opens, and again when a retry clears the failing flag.
  useEffect(() => {
    start()
  }, [failing, start])

  useEffect(() => {
    if (status !== 'completed') return
    const timer = setTimeout(onDone, 700)
    return () => clearTimeout(timer)
  }, [status, onDone])

  const retry = () => {
    if (failing)
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          next.delete('state')
          return next
        },
        { replace: true },
      )
    else start()
  }

  // The mock deck always has the same slides, so the cards shown are capped at what exists.
  const shown = Math.min(slideCount, deckSlides.length)
  const drafted = Math.min(slideCount, Math.floor((Math.min(progress, DRAFT_UNTIL) / DRAFT_UNTIL) * slideCount))
  const visible = Math.min(shown, Math.floor((drafted / slideCount) * shown + (drafted >= slideCount ? 1 : 0)))
  const drafting = progress < DRAFT_UNTIL && status === 'running'

  let line = 'Done, opening your deck'
  if (status === 'failed') line = 'Stopped while checking sources'
  else if (progress < 25) line = `Reading ${pageCount} wiki ${pageCount === 1 ? 'page' : 'pages'}`
  else if (progress < DRAFT_UNTIL) line = `Drafting slide ${Math.max(1, drafted)} of ${slideCount}`
  else if (progress < 75) line = 'Checking every claim against its source'
  else if (progress < 100) line = 'Building PPTX and PDF'

  const activity: [number, string][] = [
    [5, `Read ${pageCount} wiki ${pageCount === 1 ? 'page' : 'pages'}`],
    [20, `Outlined the deck: ${slideCount} slides`],
    [48, 'Wrote speaker notes for every slide'],
    [62, 'Matched sources to the slides'],
    [90, 'Exported PPTX and PDF'],
  ]

  return (
    <div className="mx-auto grid max-w-[1400px] gap-6 p-6 sm:p-8">
      <BuildHeader
        title="Building your deck"
        line={line}
        progress={progress}
        spinning={status === 'running'}
        actions={
          status === 'running' ? (
            <Button variant="outline" onClick={onBack}>
              Cancel
            </Button>
          ) : undefined
        }
      />
      <StepPipeline steps={jobSteps(STEPS, progress, status)} />

      {status === 'failed' && (
        <Alert tone="danger" title="Citation check failed">
          Slide 5 has a claim that no selected page supports. Try again or change the pages.
          <span className="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={retry}>
              Try again
            </Button>
            <Button variant="ghost" size="sm" onClick={onBack}>
              Change pages
            </Button>
          </span>
        </Alert>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="grid grid-cols-1 gap-5 rounded-2xl bg-surface p-5 md:grid-cols-2">
          {deckSlides.slice(0, shown).map((slide, index) =>
            index < visible ? (
              <div
                key={slide.id}
                className="animate-in duration-500 fill-mode-both fade-in zoom-in-95 slide-in-from-bottom-2"
              >
                <SlideCanvas
                  slide={slide}
                  index={index + 1}
                  total={slideCount}
                  hideFooter
                  className="rounded-2xl shadow-card"
                />
              </div>
            ) : (
              <div
                key={slide.id}
                className={cn(
                  'relative flex aspect-video flex-col justify-end overflow-hidden rounded-2xl border border-dashed border-border p-3 text-xs text-muted-foreground',
                  index === visible && drafting && 'border-primary/40 bg-background',
                )}
              >
                {index === visible && drafting && (
                  <span className="absolute inset-0 animate-pulse bg-primary-soft/60" />
                )}
                <span className="relative">{index === visible && drafting ? 'Drafting…' : index + 1}</span>
              </div>
            ),
          )}
        </div>

        <section aria-label="Activity">
          <h2 className="mb-3 text-sm font-semibold">Activity</h2>
          <ul className="grid gap-3 text-sm">
            {activity.map(([at, text]) => {
              const done = progress >= at
              return (
                <li
                  key={text}
                  className={cn(
                    'flex items-start gap-2 transition-opacity duration-500',
                    done ? 'opacity-100' : 'opacity-40',
                  )}
                >
                  <Icon
                    icon={done ? Check : Clock}
                    className={cn('mt-0.5 size-4 shrink-0', done ? 'text-success' : 'text-muted-foreground')}
                  />
                  {text}
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
