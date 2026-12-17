import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ChevronLeft, ChevronRight, Download, RefreshCw, Video } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { CitationChip } from '@/components/shared/citation-chip'
import { PageHeader } from '@/components/shared/page-header'
import { SlidePreview } from '@/components/shared/slide-preview'
import { SlideThumbnail } from '@/components/shared/slide-thumbnail'
import { deckCitations, deckSlides } from '@/mocks/account-generation'
import { cn } from 'cn'
import { ExportDialog } from './ExportDialog'

export function SlideReviewStep({ title, onRestart }: { title: string; onRestart: () => void }) {
  const [index, setIndex] = useState(0)
  const [activeCitation, setActiveCitation] = useState<number>()
  const [exporting, setExporting] = useState(false)
  const slide = deckSlides[index]!
  const sources = deckCitations.filter((citation) => slide.citations.includes(citation.n))

  const go = (next: number) => {
    setIndex(Math.max(0, Math.min(deckSlides.length - 1, next)))
    setActiveCitation(undefined)
  }

  return (
    <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-6 p-4 sm:p-8">
      <PageHeader
        title={title}
        description="Review each slide, check its sources, then export."
        actions={
          <>
            <Button variant="ghost" onClick={onRestart}>
              <Icon icon={RefreshCw} /> Start over
            </Button>
            <Button variant="outline" asChild>
              <Link to="/studio/video?deck=deck-overfitting">
                <Icon icon={Video} /> Make a video
              </Link>
            </Button>
            <Button onClick={() => setExporting(true)}>
              <Icon icon={Download} /> Export
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="info">{deckSlides.length} slides</Badge>
        <Badge tone="success" icon={CheckCircle2}>
          Every slide has a verified source
        </Badge>
      </div>

      <div className="grid min-w-0 gap-4 xl:grid-cols-[176px_minmax(0,1fr)]">
        <nav
          aria-label="Slides"
          className="grid grid-cols-2 gap-1 sm:grid-cols-4 xl:flex xl:max-h-[620px] xl:flex-col xl:overflow-y-auto"
        >
          {deckSlides.map((item, position) => (
            <SlideThumbnail
              key={item.id}
              index={position + 1}
              title={item.title}
              selected={position === index}
              onSelect={() => go(position)}
            />
          ))}
        </nav>

        <div className="grid min-w-0 content-start gap-4">
          <SlidePreview
            index={index + 1}
            total={deckSlides.length}
            title={slide.title}
            bullets={slide.bullets}
            citations={slide.citations}
            onCitationClick={setActiveCitation}
          />
          <div className="flex items-center justify-between gap-2">
            <Button variant="outline" size="sm" disabled={index === 0} onClick={() => go(index - 1)}>
              <Icon icon={ChevronLeft} /> Previous
            </Button>
            <span className="hidden text-sm text-muted-foreground sm:block">
              Slide {index + 1} of {deckSlides.length}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={index === deckSlides.length - 1}
              onClick={() => go(index + 1)}
            >
              Next <Icon icon={ChevronRight} />
            </Button>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="hover:shadow-none">
              <h2 className="text-sm font-semibold">Speaker notes</h2>
              <p className="mt-2 text-sm text-muted-foreground">{slide.notes}</p>
            </Card>
            <Card className="hover:shadow-none">
              <h2 className="text-sm font-semibold">Sources on this slide</h2>
              <ul className="mt-2 grid gap-3">
                {sources.map((source) => (
                  <li
                    key={source.n}
                    className={cn(
                      'flex gap-3 rounded-lg p-2 text-sm transition-colors',
                      activeCitation === source.n && 'bg-primary-soft',
                    )}
                  >
                    <CitationChip
                      n={source.n}
                      active={activeCitation === source.n}
                      onClick={() => setActiveCitation(source.n)}
                    />
                    <span className="min-w-0">
                      <span className="block font-medium break-words">
                        {source.source}, p. {source.page}
                      </span>
                      <span className="block text-xs text-muted-foreground">“{source.quote}”</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </div>

      <ExportDialog open={exporting} onOpenChange={setExporting} deckTitle={title} />
    </div>
  )
}
