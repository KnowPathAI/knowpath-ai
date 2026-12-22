import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Play, RefreshCw, Video } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { CitationChip } from '@/components/shared/citation-chip'
import { deckCitations, deckSlides } from '@/mocks/account-generation'
import { cn } from 'cn'
import { ExportDialog } from './ExportDialog'
import { glideTo } from './glide-to'
import { SlideCanvas } from './SlideCanvas'
import { SlidePresenter } from './SlidePresenter'
import { SlideRail } from './SlideRail'
import { StudioBar } from './StudioBar'

// All slides stacked in one scroll, each with its notes and sources right under it.
export function SlideReviewStep({ title, onRestart }: { title: string; onRestart: () => void }) {
  const [active, setActive] = useState(0)
  const [activeCitation, setActiveCitation] = useState<string>()
  const [exporting, setExporting] = useState(false)
  const [presenting, setPresenting] = useState(false)
  const [railOpen, setRailOpen] = useState(true)
  const sections = useRef<(HTMLElement | null)[]>([])
  const citeHandlers = useMemo(() => deckSlides.map((slide) => (n: number) => setActiveCitation(slide.id + n)), [])

  // The slide the person picked in the rail. It wins over the scroll position until they scroll themselves, because
  // the last slides can never reach the reading line when the scroll area ends (a phone), so scrolling alone would
  // leave the neighbour active and Present would open the wrong slide.
  const picked = useRef<number | null>(null)

  // Otherwise the active slide is the last one whose top has passed the reading line (the middle of the view, where glideTo centres a slide); at the very
  // end of the scroll area it is the last slide.
  useEffect(() => {
    let scroller: HTMLElement | null = sections.current[0]?.parentElement ?? null
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement
    if (!scroller) return
    const box = scroller
    const update = () => {
      if (picked.current !== null) return
      const line = box.getBoundingClientRect().top + box.clientHeight * 0.5
      let current = 0
      sections.current.forEach((el, position) => {
        if (el && el.getBoundingClientRect().top <= line) current = position
      })
      if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2) current = deckSlides.length - 1
      setActive(current)
    }
    const release = () => {
      picked.current = null
    }
    box.addEventListener('scroll', update, { passive: true })
    box.addEventListener('wheel', release, { passive: true })
    box.addEventListener('touchstart', release, { passive: true })
    box.addEventListener('pointerdown', release)
    window.addEventListener('keydown', release)
    update()
    return () => {
      box.removeEventListener('scroll', update)
      box.removeEventListener('wheel', release)
      box.removeEventListener('touchstart', release)
      box.removeEventListener('pointerdown', release)
      window.removeEventListener('keydown', release)
    }
  }, [])

  const jump = (position: number) => {
    picked.current = position
    setActive(position)
    const el = sections.current[position]
    if (el) glideTo(el)
  }

  return (
    <div className="mx-auto grid max-w-[1600px] gap-3 p-3 sm:px-4">
      <StudioBar>
        <div className="flex min-w-0 items-center gap-3 border-l border-border pl-4">
          <h1 className="truncate text-base font-semibold">{title}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Button variant="ghost" size="sm" aria-label="Start over" onClick={onRestart}>
            <Icon icon={RefreshCw} /> <span className="max-md:sr-only">Start over</span>
          </Button>
          <Button variant="outline" size="sm" aria-label="Make a video" asChild>
            <Link to="/studio/video?deck=deck-overfitting">
              <Icon icon={Video} /> <span className="max-md:sr-only">Make a video</span>
            </Link>
          </Button>
          <Button variant="outline" size="sm" aria-label="Export" onClick={() => setExporting(true)}>
            <Icon icon={Download} /> <span className="max-md:sr-only">Export</span>
          </Button>
          <Button size="sm" aria-label="Present" onClick={() => setPresenting(true)}>
            <Icon icon={Play} /> <span className="max-md:sr-only">Present</span>
          </Button>
        </div>
      </StudioBar>

      <div
        className={cn(
          'grid grid-cols-[minmax(0,1fr)] items-start gap-3 xl:transition-[grid-template-columns] xl:duration-300 xl:ease-out',
          railOpen ? 'xl:grid-cols-[168px_minmax(0,1fr)]' : 'xl:grid-cols-[40px_minmax(0,1fr)]',
        )}
      >
        <SlideRail active={active} open={railOpen} onOpenChange={setRailOpen} onJump={jump} />

        <div className="grid gap-8 rounded-xl bg-surface p-3 sm:p-6">
          {deckSlides.map((slide, position) => {
            const sources = deckCitations.filter((citation) => slide.citations.includes(citation.n))
            return (
              <section
                key={slide.id}
                ref={(el) => {
                  sections.current[position] = el
                }}
                data-index={position}
                aria-label={`Slide ${position + 1}`}
                className="mx-auto grid w-full max-w-[1180px] gap-3"
              >
                <SlideCanvas
                  slide={slide}
                  index={position + 1}
                  total={deckSlides.length}
                  onCitationClick={citeHandlers[position]}
                  className="rounded-2xl shadow-card"
                />
                <div className="grid gap-2 px-1 text-sm">
                  <p className="text-muted-foreground">
                    <span className="font-medium text-foreground">Notes. </span>
                    {slide.notes}
                  </p>
                  {sources.length > 0 && (
                    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      {sources.map((source) => {
                        const on = activeCitation === slide.id + source.n
                        return (
                          <li
                            key={source.n}
                            className={cn('flex items-center gap-1.5 rounded-md px-1', on && 'bg-primary-soft')}
                          >
                            <CitationChip
                              n={source.n}
                              active={on}
                              onClick={() => setActiveCitation(slide.id + source.n)}
                            />
                            {source.source}, p. {source.page}
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      </div>

      <ExportDialog open={exporting} onOpenChange={setExporting} deckTitle={title} />
      {presenting && <SlidePresenter start={active} onClose={() => setPresenting(false)} />}
    </div>
  )
}
