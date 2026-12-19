import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AudioLines } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { jobSteps, useMockJob } from '@/hooks/use-mock-job'
import { decks, videoCues, voices } from '@/mocks/account-generation'
import { cn } from 'cn'
import { BuildHeader } from './BuildHeader'
import { StepPipeline } from './StepPipeline'
import type { VideoOptions } from './VideoCreateStep'

const STEPS = ['Narrate each slide', 'Create subtitles', 'Render video', 'Upload']
// Narration is the first stretch of the job; the waveform moves only while it runs.
const NARRATE_UNTIL = 40
const WAVE = Array.from({ length: 28 }, (_, n) => 20 + ((n * 37) % 70))

// Mock only: `?state=job-failed` makes text-to-speech fail once.
export function VideoGenerateStep({
  options,
  onDone,
  onBack,
}: {
  options: VideoOptions
  onDone: () => void
  onBack: () => void
}) {
  const [params, setParams] = useSearchParams()
  const failing = params.get('state') === 'job-failed'
  const job = useMockJob(7000, failing ? 40 : undefined)
  const { start, progress, status } = job
  const deck = decks.find((item) => item.id === options.deckId) ?? decks[0]!
  const voice = voices.find((item) => item.id === options.voice)

  useEffect(() => {
    start()
  }, [failing, start])

  useEffect(() => {
    if (status !== 'completed') return
    const timer = setTimeout(onDone, 700)
    return () => clearTimeout(timer)
  }, [status, onDone])

  const lines = videoCues.length
  const spoken = Math.min(lines, Math.floor((Math.min(progress, NARRATE_UNTIL) / NARRATE_UNTIL) * lines))
  const current = videoCues[Math.max(0, Math.min(lines - 1, spoken - (spoken < lines ? 0 : 1)))]!
  const narrating = progress < NARRATE_UNTIL && status === 'running'

  let line = 'Done, opening your video'
  if (status === 'failed') line = 'Stopped while narrating'
  else if (progress < NARRATE_UNTIL) line = `Narrating line ${Math.min(lines, spoken + 1)} of ${lines}`
  else if (progress < 60) line = 'Timing the subtitles'
  else if (progress < 90) line = 'Rendering the video'
  else if (progress < 100) line = 'Uploading'

  return (
    <div className="mx-auto grid max-w-[1400px] gap-6 p-6 sm:p-8">
      <BuildHeader
        title="Rendering your video"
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

      {status === 'running' && progress > 15 && progress < 35 && (
        <Alert tone="warning" title="Retrying narration">
          The voice service was slow on slide 3. Retrying once.
        </Alert>
      )}
      {status === 'failed' && (
        <Alert tone="danger" title="Narration failed">
          Text-to-speech failed for slide 4 after 3 tries. Nothing was charged, try again.
          <span className="mt-3 flex flex-wrap gap-2">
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
          </span>
        </Alert>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="grid w-full gap-3" style={{ maxWidth: 'max(320px, calc((100vh - 26rem) * 16 / 9))' }}>
          <div className="relative flex aspect-video flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl bg-ink px-8 text-ink-foreground">
            <p className="text-center text-xl font-semibold sm:text-3xl">{deck.title}</p>
            <div aria-hidden className="flex h-14 items-center gap-1">
              {WAVE.map((height, index) => (
                <span
                  key={index}
                  className={cn('w-1.5 rounded-full bg-primary', narrating ? 'animate-pulse' : 'opacity-30')}
                  style={{
                    height: `${narrating ? height : 20}%`,
                    animationDelay: `${(index % 7) * 90}ms`,
                    animationDuration: '700ms',
                  }}
                />
              ))}
            </div>
            {options.subtitles && spoken > 0 && (
              <p
                key={current.start}
                className="absolute inset-x-6 bottom-5 mx-auto w-fit max-w-[90%] animate-in rounded-lg bg-ink/80 px-3 py-1.5 text-center text-sm duration-300 fade-in"
              >
                {current.text}
              </p>
            )}
          </div>
          <div
            role="img"
            aria-label={`Narration: ${spoken} of ${lines} lines done`}
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${lines}, minmax(0, 1fr))` }}
          >
            {videoCues.map((cue, index) => (
              <span
                key={cue.start}
                className={cn(
                  'h-2 rounded-full transition-colors duration-500',
                  index < spoken ? 'bg-primary' : 'bg-border',
                )}
              />
            ))}
          </div>
        </div>

        <dl className="grid gap-4 text-sm">
          <div>
            <dt className="text-muted-foreground">Deck</dt>
            <dd className="font-medium">{deck.title}</dd>
            <dd className="text-xs text-muted-foreground">{deck.slides} slides</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Voice</dt>
            <dd className="flex items-center gap-2 font-medium">
              <Icon icon={AudioLines} className="size-4 text-primary" />
              {voice?.label}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Subtitles</dt>
            <dd>{options.subtitles ? <Badge tone="success">On</Badge> : <Badge tone="neutral">Off</Badge>}</dd>
          </div>
          <p className="text-xs text-muted-foreground">You can leave this page. We will notify you when it is ready.</p>
        </dl>
      </div>
    </div>
  )
}
