// Reference design for SCRUM-311 (Studio). Not part of the real flow: copy the parts you need into the real pages.
// Steps 1 and 3 reuse the real SlideSourceStep and VideoCreateStep unchanged. Every number and text comes from mocks/account-generation.
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  AudioLines,
  Check,
  Clock,
  Download,
  FileText,
  Captions,
  Loader2,
  PanelLeftClose,
  Pause,
  Play,
  RotateCcw,
  RefreshCw,
  Video,
  X,
  Film,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/input'
import { ProcessStatusBadge } from '@/components/shared/process-status-badge'
import { CitationChip } from '@/components/shared/citation-chip'
import { jobSteps, useMockJob } from '@/hooks/use-mock-job'
import { deckCitations, deckSlides, decks, videoCues, voices } from '@/mocks/account-generation'
import { cn } from 'cn'
import { ExportDialog } from '../ExportDialog'
import { SlideSourceStep, type DeckOptions } from '../SlideSourceStep'
import { VideoCreateStep, type VideoOptions } from '../VideoCreateStep'
import { SlideCanvas } from './SlideCanvas'

// Studio shell: no side column. A fixed top bar holds the Slides/Video switch and the page's own actions; only the content below scrolls.
const BarSlot = createContext<HTMLElement | null>(null)
export function StudioShell() {
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const tab = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-rail',
      isActive ? 'bg-selected font-medium' : 'text-muted-foreground',
    )
  return (
    <BarSlot.Provider value={slot}>
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex h-12 shrink-0 items-center gap-4 border-b border-border bg-background px-4">
          <nav aria-label="Studio" className="flex items-center gap-1">
            <NavLink to="/studio-preview/slides" className={tab}>
              Slides
            </NavLink>
            <NavLink to="/studio-preview/video" className={tab}>
              Video
            </NavLink>
          </nav>
          <div ref={setSlot} className="flex min-w-0 flex-1 items-center justify-between gap-3" />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </BarSlot.Provider>
  )
}

// Eased scroll to an element inside its scroll container. scrollIntoView({ behavior: 'smooth' }) is not reliable here, so this animates scrollTop itself.
let cancelScroll: (() => void) | null = null
function glideTo(el: HTMLElement) {
  cancelScroll?.()
  let box: HTMLElement | null = el.parentElement
  while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement
  if (!box) return
  const target =
    box.scrollTop +
    (el.getBoundingClientRect().top - box.getBoundingClientRect().top) -
    (box.clientHeight - el.offsetHeight) / 2
  const from = box.scrollTop
  const dist = target - from
  if (Math.abs(dist) < 2) return
  // Runs even with reduced-motion on: the person just asked to travel to a slide, and a jump loses the sense of where they are.
  const dur = Math.min(380, 180 + Math.abs(dist) * 0.04)
  const t0 = performance.now()
  let raf = 0
  const stop = () => {
    cancelAnimationFrame(raf)
    box.removeEventListener('wheel', stop)
    box.removeEventListener('touchstart', stop)
    cancelScroll = null
  }
  box.addEventListener('wheel', stop, { passive: true })
  box.addEventListener('touchstart', stop, { passive: true })
  cancelScroll = stop
  const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
  const tick = (now: number) => {
    const k = Math.min(1, (now - t0) / dur)
    box.scrollTop = from + dist * ease(k)
    if (k < 1) raf = requestAnimationFrame(tick)
    else stop()
  }
  raf = requestAnimationFrame(tick)
}

// Defaults used when a result page is opened directly, without coming from the form. Kept outside the components so they stay the same object between renders.
const DEFAULT_DECK: DeckOptions = { pageIds: ['a', 'b', 'c'], slideCount: 8, language: 'en' }
const DEFAULT_VIDEO: VideoOptions = { deckId: decks[0]!.id, voice: voices[0]!.id, subtitles: true }

const wrap = 'mx-auto grid max-w-[1400px] gap-6 p-6 sm:p-8'

// Steps 1 and 3 of the flow reuse the real, unchanged forms.
export function SlidesStart() {
  const nav = useNavigate()
  return <SlideSourceStep onGenerate={(options) => nav('/studio-preview/slides/generating', { state: options })} />
}
export function VideoStart() {
  const nav = useNavigate()
  return <VideoCreateStep onGenerate={(options) => nav('/studio-preview/video/generating', { state: options })} />
}

type StepState = 'done' | 'running' | 'queued'
const toState = (s: string): StepState => (s === 'completed' ? 'done' : s === 'running' ? 'running' : 'queued')

// Horizontal pipeline: one pill per step, joined by a line that fills as the job advances.
function Pipeline({ steps }: { steps: { label: string; state: StepState }[] }) {
  return (
    <ol className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {steps.map((s) => (
        <li key={s.label} className="grid gap-2">
          <span
            className={cn(
              'h-1 rounded-full transition-colors duration-500',
              s.state === 'queued' ? 'bg-border' : 'bg-primary',
              s.state === 'running' && 'animate-pulse',
            )}
          />
          <span className={cn('text-sm font-medium', s.state === 'queued' && 'text-muted-foreground')}>{s.label}</span>
          <span className="w-fit">
            <ProcessStatusBadge
              status={s.state === 'done' ? 'completed' : s.state}
              label={s.state === 'done' ? 'Done' : s.state === 'running' ? 'Working' : 'Waiting'}
            />
          </span>
        </li>
      ))}
    </ol>
  )
}

function Header({ title, line, pct, onCancel }: { title: string; line: string; pct: number; onCancel: () => void }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[32px] leading-tight font-bold tracking-tight">{title}</h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
          <Icon icon={Loader2} className={cn('size-4', pct < 100 && 'animate-spin')} />
          {line}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-4xl font-bold tracking-tight tabular-nums">
          {Math.round(pct)}
          <span className="text-xl text-muted-foreground">%</span>
        </span>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  )
}

export function SlidesGenerating() {
  const nav = useNavigate()
  const opts = (useLocation().state as DeckOptions | null) ?? DEFAULT_DECK
  const total = opts.slideCount
  const shown = Math.min(total, 8)
  const job = useMockJob(2500)
  const { start } = job
  useEffect(() => {
    start()
  }, [start])
  useEffect(() => {
    if (job.status !== 'completed') return
    const t = setTimeout(() => nav('/studio-preview/slides/review', { state: opts }), 400)
    return () => clearTimeout(t)
  }, [job.status, nav, opts])
  const drafted = Math.min(total, Math.floor((Math.min(job.progress, 50) / 50) * total))
  const visible = Math.min(shown, Math.floor((drafted / total) * shown + (drafted >= total ? 1 : 0)))
  const raw = jobSteps(['Read wiki', 'Draft slides', 'Check sources', 'Build files'], job.progress, job.status)
  const line =
    job.progress < 25
      ? `Reading ${opts.pageIds.length} wiki pages`
      : job.progress < 50
        ? `Drafting slide ${Math.max(1, drafted)} of ${total}`
        : job.progress < 75
          ? 'Checking every claim against its source'
          : job.progress < 100
            ? 'Building PPTX and PDF'
            : 'Done, opening your deck'
  const log = [
    [5, `Read ${opts.pageIds.length} wiki pages`],
    [20, 'Outlined the deck: ' + total + ' slides'],
    [48, 'Wrote speaker notes for every slide'],
    [62, 'Matched 4 sources to the slides'],
    [90, 'Exported PPTX and PDF'],
  ] as const
  return (
    <div className={wrap}>
      <Header
        title="Building your deck"
        line={line}
        pct={job.progress}
        onCancel={() => nav('/studio-preview/slides')}
      />
      <Pipeline steps={raw.map((s) => ({ label: s.label, state: toState(s.status) }))} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="grid grid-cols-1 gap-5 rounded-2xl bg-surface p-5 md:grid-cols-2">
          {deckSlides.slice(0, shown).map((s, i) =>
            i < visible ? (
              <div
                key={s.id}
                className="animate-in fade-in zoom-in-95 slide-in-from-bottom-2 duration-500 fill-mode-both"
              >
                <SlideCanvas slide={s} index={i + 1} total={total} hideFooter className="shadow-card rounded-2xl" />
              </div>
            ) : (
              <div
                key={s.id}
                className={cn(
                  'relative flex aspect-video flex-col justify-end overflow-hidden rounded-2xl border border-dashed border-border p-3 text-xs text-muted-foreground',
                  i === visible && job.progress < 50 && 'border-primary/40 bg-background',
                )}
              >
                {i === visible && job.progress < 50 && (
                  <span className="absolute inset-0 animate-pulse bg-primary-soft/60" />
                )}
                <span className="relative">{i === visible && job.progress < 50 ? 'Drafting…' : i + 1}</span>
              </div>
            ),
          )}
        </div>
        <ul className="grid gap-3 text-sm">
          <li className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Activity</li>
          {log.map(([at, text]) => (
            <li
              key={text}
              className={cn(
                'flex items-start gap-2 transition-opacity duration-500',
                job.progress >= at ? 'opacity-100' : 'opacity-25',
              )}
            >
              <Icon
                icon={job.progress >= at ? Check : Clock}
                className={cn('mt-0.5 size-4 shrink-0', job.progress >= at ? 'text-success' : 'text-muted-foreground')}
              />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Presenter({ start, onClose }: { start: number; onClose: () => void }) {
  const [i, setI] = useState(start)
  const [prev, setPrev] = useState<{ n: number; dir: 1 | -1 } | null>(null)
  const shown = useRef(start)
  useEffect(() => {
    if (shown.current === i) return
    setPrev({ n: shown.current, dir: i > shown.current ? 1 : -1 })
    shown.current = i
    const id = setTimeout(() => setPrev(null), 380)
    return () => clearTimeout(id)
  }, [i])
  const ref = useRef<HTMLDivElement>(null)
  const last = deckSlides.length - 1
  useEffect(() => {
    const el = ref.current
    void el?.requestFullscreen?.().catch(() => undefined)
    const onFs = () => {
      if (!document.fullscreenElement) onClose()
    }
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      document.removeEventListener('fullscreenchange', onFs)
      if (document.fullscreenElement) void document.exitFullscreen()
    }
  }, [onClose])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault()
        setI((n) => Math.min(last, n + 1))
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        setI((n) => Math.max(0, n - 1))
      }
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [last, onClose])
  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Presentation"
      className="group fixed inset-0 z-50 flex items-center justify-center bg-black"
    >
      <div
        className="relative aspect-video w-[min(100vw,calc(100vh*16/9))] overflow-hidden"
        onClick={() => setI((n) => Math.min(last, n + 1))}
      >
        {prev && (
          <div
            key={'out' + prev.n}
            className={cn(
              'absolute inset-0 animate-out fade-out duration-300 fill-mode-forwards',
              prev.dir === 1 ? 'slide-out-to-left-8' : 'slide-out-to-right-8',
            )}
          >
            <SlideCanvas
              slide={deckSlides[prev.n]!}
              index={prev.n + 1}
              total={deckSlides.length}
              hideFooter
              className="rounded-none border-0"
            />
          </div>
        )}
        <div
          key={'in' + i}
          className={cn(
            'absolute inset-0',
            prev && 'animate-in fade-in duration-300 fill-mode-both',
            prev && (prev.dir === 1 ? 'slide-in-from-right-8' : 'slide-in-from-left-8'),
          )}
        >
          <SlideCanvas
            slide={deckSlides[i]!}
            index={i + 1}
            total={deckSlides.length}
            hideFooter
            className="rounded-none border-0"
          />
        </div>
      </div>
      <div className="absolute top-4 right-4 flex items-center gap-3 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
        <span className="rounded-full bg-black/60 px-3 py-1 text-xs text-white tabular-nums">
          {i + 1} / {deckSlides.length}
        </span>
        <Button variant="outline" size="sm" onClick={onClose}>
          <Icon icon={X} /> Exit
        </Button>
      </div>
    </div>
  )
}

export function SlidesReview() {
  const nav = useNavigate()
  const [active, setActive] = useState(0)
  const [cite, setCite] = useState<string>()
  const [exporting, setExporting] = useState(false)
  const [presenting, setPresenting] = useState(false)
  const slot = useContext(BarSlot)
  const [rail, setRail] = useState(true)
  const refs = useRef<(HTMLElement | null)[]>([])
  const handlers = useMemo(() => deckSlides.map((s) => (n: number) => setCite(s.id + n)), [])
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((x, y) => y.intersectionRatio - x.intersectionRatio)[0]
        if (hit) setActive(Number((hit.target as HTMLElement).dataset.index))
      },
      { rootMargin: '-30% 0px -50% 0px', threshold: [0, 0.5, 1] },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])
  const jump = (n: number) => {
    const el = refs.current[n]
    if (el) glideTo(el)
  }
  return (
    <div className="mx-auto grid max-w-[1600px] gap-3 p-3 sm:px-4">
      {slot &&
        createPortal(
          <>
            <div className="flex min-w-0 items-center gap-3 border-l border-border pl-4">
              <h1 className="truncate text-base font-semibold">Overfitting and regularization</h1>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button variant="ghost" size="sm" onClick={() => nav('/studio-preview/slides')}>
                <Icon icon={RefreshCw} /> Start over
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to="/studio-preview/video?deck=deck-overfitting">
                  <Icon icon={Video} /> Make a video
                </Link>
              </Button>
              <Button variant="outline" size="sm" onClick={() => setExporting(true)}>
                <Icon icon={Download} /> Export
              </Button>
              <Button size="sm" onClick={() => setPresenting(true)}>
                <Icon icon={Play} /> Present
              </Button>
            </div>
          </>,
          slot,
        )}

      <div
        className={`grid items-start gap-3 xl:transition-[grid-template-columns] xl:duration-300 xl:ease-out ${rail ? 'xl:grid-cols-[168px_minmax(0,1fr)]' : 'xl:grid-cols-[40px_minmax(0,1fr)]'}`}
      >
        <div className="grid gap-2 overflow-hidden xl:sticky xl:top-3">
          <Button
            variant="ghost"
            size="sm"
            aria-label={rail ? 'Collapse slide list' : 'Show slide list'}
            aria-expanded={rail}
            title={rail ? 'Collapse slide list' : 'Show slide list'}
            onClick={() => setRail((v) => !v)}
            className="justify-self-start"
          >
            <Icon icon={rail ? PanelLeftClose : Film} />
          </Button>
          <div
            className={cn(
              'transition-opacity duration-200 xl:w-[168px]',
              rail ? 'opacity-100 delay-100' : 'invisible opacity-0',
            )}
            aria-hidden={!rail}
          >
            <nav
              aria-label="Slides"
              className="flex gap-2 overflow-x-auto p-1 xl:max-h-[calc(100vh-9rem)] xl:flex-col xl:overflow-x-hidden xl:overflow-y-auto"
            >
              {deckSlides.map((s, p) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jump(p)}
                  aria-label={`Slide ${p + 1}: ${s.title}`}
                  aria-current={p === active || undefined}
                  className="flex w-40 shrink-0 gap-1.5 text-left outline-none xl:w-full"
                >
                  <span
                    className={cn(
                      'w-3 pt-1 text-right text-xs tabular-nums',
                      p === active ? 'font-semibold text-primary' : 'text-muted-foreground',
                    )}
                  >
                    {p + 1}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      'pointer-events-none block min-w-0 flex-1 overflow-hidden rounded-lg ring-2 ring-offset-1 transition-shadow',
                      p === active ? 'ring-primary' : 'ring-transparent',
                    )}
                  >
                    <SlideCanvas slide={s} index={p + 1} total={deckSlides.length} hideFooter />
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="grid gap-8 rounded-xl bg-surface p-3 sm:p-6">
          {deckSlides.map((s, p) => {
            const sources = deckCitations.filter((c) => s.citations.includes(c.n))
            return (
              <section
                key={s.id}
                ref={(el) => {
                  refs.current[p] = el
                }}
                data-index={p}
                aria-label={`Slide ${p + 1}`}
                className="mx-auto grid w-full max-w-[1180px] gap-3"
              >
                <SlideCanvas
                  slide={s}
                  index={p + 1}
                  total={deckSlides.length}
                  onCitationClick={handlers[p]}
                  className="shadow-card rounded-2xl"
                />
                <div className="grid gap-2 px-1 text-sm">
                  <p className="text-muted-foreground">
                    <span className="font-medium text-foreground">Notes. </span>
                    {s.notes}
                  </p>
                  {sources.length > 0 && (
                    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      {sources.map((c) => (
                        <li
                          key={c.n}
                          className={cn(
                            'flex items-center gap-1.5 rounded-md px-1',
                            cite === s.id + c.n && 'bg-primary-soft',
                          )}
                        >
                          <CitationChip n={c.n} active={cite === s.id + c.n} onClick={() => setCite(s.id + c.n)} />
                          {c.source}, p. {c.page}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      </div>
      <ExportDialog open={exporting} onOpenChange={setExporting} deckTitle="Overfitting and regularization" />
      {presenting && <Presenter start={active} onClose={() => setPresenting(false)} />}
    </div>
  )
}

const bars = Array.from({ length: 28 }, (_, n) => 20 + ((n * 37) % 70))

export function VideoGenerating() {
  const nav = useNavigate()
  const opts = (useLocation().state as VideoOptions | null) ?? DEFAULT_VIDEO
  const deck = decks.find((d) => d.id === opts.deckId) ?? decks[0]!
  const voice = voices.find((v) => v.id === opts.voice)
  const job = useMockJob(3000)
  const { start } = job
  useEffect(() => {
    start()
  }, [start])
  useEffect(() => {
    if (job.status !== 'completed') return
    const t = setTimeout(() => nav('/studio-preview/video/ready', { state: opts }), 400)
    return () => clearTimeout(t)
  }, [job.status, nav, opts])
  const n = videoCues.length
  const spoken = Math.min(n, Math.floor((Math.min(job.progress, 40) / 40) * n))
  const cur = videoCues[Math.max(0, Math.min(n - 1, spoken - (spoken < n ? 0 : 1)))]!
  const narrating = job.progress < 40
  const raw = jobSteps(['Narrate', 'Subtitles', 'Render', 'Upload'], job.progress, job.status)
  const line =
    job.progress < 40
      ? `Narrating line ${Math.min(n, spoken + 1)} of ${n}`
      : job.progress < 60
        ? 'Timing the subtitles'
        : job.progress < 90
          ? 'Rendering the video'
          : job.progress < 100
            ? 'Uploading'
            : 'Done, opening your video'
  return (
    <div className={wrap}>
      <Header
        title="Rendering your video"
        line={line}
        pct={job.progress}
        onCancel={() => nav('/studio-preview/video')}
      />
      <Pipeline steps={raw.map((s) => ({ label: s.label, state: toState(s.status) }))} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="grid w-full gap-3" style={{ maxWidth: 'calc((100vh - 26rem) * 16 / 9)' }}>
          <div className="relative flex aspect-video flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl bg-ink px-8 text-ink-foreground">
            <p className="text-center text-xl font-semibold sm:text-3xl">{deck.title}</p>
            <div aria-hidden className="flex h-14 items-center gap-1">
              {bars.map((h, k) => (
                <span
                  key={k}
                  className={cn('w-1.5 rounded-full bg-primary', narrating ? 'animate-pulse' : 'opacity-30')}
                  style={{
                    height: `${narrating ? h : 20}%`,
                    animationDelay: `${(k % 7) * 90}ms`,
                    animationDuration: '700ms',
                  }}
                />
              ))}
            </div>
            {opts.subtitles && spoken > 0 && (
              <p
                key={cur.start}
                className="animate-in fade-in absolute inset-x-6 bottom-5 mx-auto w-fit max-w-[90%] rounded-lg bg-ink/80 px-3 py-1.5 text-center text-sm duration-300"
              >
                {cur.text}
              </p>
            )}
          </div>
          <div
            aria-label="Narration timeline"
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
          >
            {videoCues.map((c, k) => (
              <span
                key={c.start}
                className={cn(
                  'h-2 rounded-full transition-colors duration-500',
                  k < spoken ? 'bg-primary' : 'bg-border',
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
            <dd>{opts.subtitles ? <Badge tone="success">On</Badge> : <Badge tone="neutral">Off</Badge>}</dd>
          </div>
          <p className="text-xs text-muted-foreground">You can leave this page. We will notify you when it is ready.</p>
        </dl>
      </div>
    </div>
  )
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const DURATION = 45

function LecturePlayer({
  title,
  subtitles,
  time,
  playing,
  onTime,
  onPlaying,
}: {
  title: string
  subtitles: boolean
  time: number
  playing: boolean
  onTime: (n: number) => void
  onPlaying: (b: boolean) => void
}) {
  const [cc, setCc] = useState(subtitles)
  const ended = time >= DURATION
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      onTime(Math.min(DURATION, time + 0.25))
      if (time + 0.25 >= DURATION) onPlaying(false)
    }, 250)
    return () => clearInterval(id)
  }, [playing, time, onTime, onPlaying])
  const cue = videoCues.find((c) => time >= c.start && time < c.end)
  const toggle = () => {
    if (ended) onTime(0)
    onPlaying(!playing || ended)
  }
  return (
    <div className="grid gap-3">
      <div
        role="group"
        aria-label={title + ' player'}
        className="relative flex aspect-video flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl bg-ink px-8 text-ink-foreground"
        style={{ maxHeight: 'calc(100vh - 14rem)' }}
      >
        <p className={cn('text-center text-xl font-semibold transition-opacity sm:text-3xl', playing && 'opacity-60')}>
          {title}
        </p>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? 'Pause video' : ended ? 'Replay video' : 'Play video'}
          className={cn(
            'flex size-14 items-center justify-center rounded-full bg-white/90 text-ink outline-none transition-all hover:scale-105 focus-visible:ring-2 focus-visible:ring-primary',
            playing && 'scale-90 opacity-0 hover:opacity-100',
          )}
        >
          <Icon icon={playing ? Pause : ended ? RotateCcw : Play} size="lg" />
        </button>
        {cc && subtitles && cue && (
          <p
            key={cue.start}
            className="animate-in fade-in absolute inset-x-4 bottom-5 mx-auto w-fit max-w-[90%] rounded-lg bg-ink/80 px-3 py-1.5 text-center text-sm duration-200"
          >
            {cue.text}
          </p>
        )}
      </div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon-sm" aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>
          <Icon icon={playing ? Pause : Play} />
        </Button>
        <span className="w-10 text-xs text-muted-foreground tabular-nums">{fmt(time)}</span>
        <input
          type="range"
          min={0}
          max={DURATION}
          step={0.25}
          value={time}
          aria-label="Seek"
          onChange={(e) => onTime(Number(e.target.value))}
          className="h-2 min-w-0 flex-1 cursor-pointer accent-primary"
        />
        <span className="w-10 text-xs text-muted-foreground tabular-nums">{fmt(DURATION)}</span>
        {subtitles && (
          <Button
            variant={cc ? 'soft' : 'ghost'}
            size="icon-sm"
            aria-label="Subtitles"
            aria-pressed={cc}
            onClick={() => setCc((v) => !v)}
          >
            <Icon icon={Captions} />
          </Button>
        )}
      </div>
    </div>
  )
}

export function VideoReady() {
  const opts = (useLocation().state as VideoOptions | null) ?? DEFAULT_VIDEO
  const deck = decks.find((d) => d.id === opts.deckId) ?? decks[0]!
  const voice = voices.find((v) => v.id === opts.voice)
  const nav = useNavigate()
  const slot = useContext(BarSlot)
  const [q, setQ] = useState('')
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const cues = videoCues.filter((c) => c.text.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="mx-auto grid max-w-[1600px] gap-3 p-3 sm:px-4">
      {slot &&
        createPortal(
          <>
            <div className="flex min-w-0 items-center gap-3 border-l border-border pl-4">
              <h1 className="truncate text-base font-semibold">{deck.title}</h1>
              <Badge tone="success" icon={Check}>
                Ready
              </Badge>
              <span className="hidden truncate text-xs text-muted-foreground md:inline">
                0:45 sample · MP4 · {voice?.label}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button variant="ghost" size="sm" onClick={() => nav('/studio-preview/video')}>
                <Icon icon={RefreshCw} /> New video
              </Button>
              {opts.subtitles && (
                <Button variant="outline" size="sm" onClick={() => toast.success('Mock download: lecture.vtt')}>
                  <Icon icon={FileText} /> Subtitles
                </Button>
              )}
              <Button size="sm" onClick={() => toast.success('Mock download: lecture.mp4')}>
                <Icon icon={Download} /> Download MP4
              </Button>
            </div>
          </>,
          slot,
        )}
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-xl bg-surface p-3 sm:p-6">
          <LecturePlayer
            title={deck.title}
            subtitles={opts.subtitles}
            time={time}
            playing={playing}
            onTime={setTime}
            onPlaying={setPlaying}
          />
        </div>
        <aside className="grid gap-3 rounded-xl border border-border p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Transcript</h2>
            <span className="text-xs text-muted-foreground">{videoCues.length} lines</span>
          </div>
          <SearchInput
            aria-label="Search transcript"
            placeholder="Search transcript"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <ul className="grid max-h-[calc(100vh-16rem)] gap-0.5 overflow-y-auto">
            {cues.map((c) => {
              const on = time >= c.start && time < c.end
              return (
                <li key={c.start}>
                  <button
                    type="button"
                    onClick={() => {
                      setTime(c.start)
                      setPlaying(true)
                    }}
                    aria-current={on || undefined}
                    className={cn(
                      'flex w-full gap-3 rounded-lg px-2 py-2 text-left text-sm transition-colors outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-primary',
                      on && 'bg-primary-soft',
                    )}
                  >
                    <span
                      className={cn(
                        'w-9 shrink-0 pt-0.5 text-xs tabular-nums',
                        on ? 'text-primary' : 'text-muted-foreground',
                      )}
                    >
                      {fmt(c.start)}
                    </span>
                    <span>{c.text}</span>
                  </button>
                </li>
              )
            })}
            {cues.length === 0 && <li className="px-2 py-4 text-sm text-muted-foreground">No line matches.</li>}
          </ul>
        </aside>
      </div>
    </div>
  )
}
