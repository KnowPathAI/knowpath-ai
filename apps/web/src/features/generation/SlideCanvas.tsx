import { memo, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { CitationChip } from '@/components/shared/citation-chip'
import { Icon } from '@/components/ui/icon'
import type { DeckSlide } from '@/mocks/account-generation'
import { cn } from 'cn'
import { Chart, Net } from './SlideDiagrams'
import { Lines, Split, Stack, Title } from './SlideLayout'
import { cq } from './slide-units'

// "High bias: too simple (underfits)" -> "too simple"; falls back to the whole text if the format changes.
const detail = (text = '') => (text.split(': ')[1] ?? text).replace(/ \(.*\)/, '')

// One slide drawn with plain components, sized with container units so it scales from thumbnail to full screen.
function SlideCanvasImpl({
  slide,
  index,
  total,
  className,
  onCitationClick,
  hideFooter = false,
}: {
  slide: DeckSlide
  index: number
  total: number
  className?: string
  onCitationClick?: (n: number) => void
  hideFooter?: boolean
}) {
  const [a, b, c] = slide.bullets
  const dark = slide.id === 's8'
  let body: ReactNode
  switch (slide.id) {
    case 's1':
      body = (
        <Split
          left={
            <>
              <Title>{slide.title}</Title>
              <p className="text-muted-foreground" style={{ fontSize: cq(2.2) }}>
                {a}.
              </p>
            </>
          }
          right={<Chart />}
        />
      )
      break
    case 's2':
      body = (
        <Split
          left={
            <>
              <Title>{slide.title}</Title>
              <Lines items={slide.bullets} />
            </>
          }
          right={<Chart gap />}
        />
      )
      break
    case 's3':
      body = (
        <Stack>
          <Title>{slide.title}</Title>
          <div className="grid grid-cols-2" style={{ gap: cq(5) }}>
            {[
              { k: 'High bias', t: detail(a), s: 'underfitting' },
              { k: 'High variance', t: detail(b), s: 'overfitting' },
            ].map((x) => (
              <div key={x.k} className="border-t border-foreground/15" style={{ paddingTop: cq(1.6) }}>
                <p className="text-muted-foreground" style={{ fontSize: cq(1.6) }}>
                  {x.s}
                </p>
                <p className="font-light" style={{ fontSize: cq(3.6), marginTop: cq(0.6) }}>
                  {x.k}
                </p>
                <p className="text-muted-foreground" style={{ fontSize: cq(2), marginTop: cq(0.8) }}>
                  {x.t}
                </p>
              </div>
            ))}
          </div>
          <p className="flex items-center text-primary" style={{ fontSize: cq(2.1), gap: cq(1) }}>
            <Icon icon={Check} className="size-[2.1cqw]" />
            {c}
          </p>
        </Stack>
      )
      break
    case 's4':
      body = (
        <Stack>
          <Title>{slide.title}</Title>
          <p className="font-serif italic" style={{ fontSize: cq(5) }}>
            L(w) = Loss + <span className="text-primary">λ‖w‖²</span>
          </p>
          <ul className="grid grid-cols-3" style={{ gap: cq(3) }}>
            {slide.bullets.map((t) => (
              <li
                key={t}
                className="border-t border-foreground/15 leading-snug"
                style={{ fontSize: cq(1.85), paddingTop: cq(1.3) }}
              >
                {t}
              </li>
            ))}
          </ul>
        </Stack>
      )
      break
    case 's5':
      body = (
        <Split
          left={
            <>
              <Title>{slide.title}</Title>
              <Lines items={slide.bullets} />
            </>
          }
          right={<Net />}
        />
      )
      break
    case 's6':
      body = (
        <Stack>
          <Title>{slide.title}</Title>
          <div className="grid grid-cols-3" style={{ gap: cq(4) }}>
            {[
              ['Train', 'Fit the weights'],
              ['Validate', 'Tune hyperparameters'],
              ['Test', 'Report once'],
            ].map(([k, s], i) => (
              <div
                key={k}
                className={cn('border-t', i === 2 ? 'border-primary' : 'border-foreground/15')}
                style={{ paddingTop: cq(1.6), borderTopWidth: i === 2 ? cq(0.25) : undefined }}
              >
                <p className={cn('font-light', i === 2 && 'text-primary')} style={{ fontSize: cq(3.6) }}>
                  {k}
                </p>
                <p className="text-muted-foreground" style={{ fontSize: cq(1.9), marginTop: cq(0.6) }}>
                  {s}
                </p>
              </div>
            ))}
          </div>
          <p className="text-muted-foreground" style={{ fontSize: cq(1.8) }}>
            {b}
          </p>
        </Stack>
      )
      break
    case 's7':
      body = (
        <Stack>
          <Title>{slide.title}</Title>
          <ul>
            {slide.bullets.map((t) => (
              <li
                key={t}
                className="flex items-center border-t border-foreground/15"
                style={{ gap: cq(1.6), padding: `${cq(1.1)} 0`, fontSize: cq(2.1) }}
              >
                <span className="text-primary">
                  <Icon icon={Check} className="size-[2.1cqw]" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </Stack>
      )
      break
    default:
      body = (
        <Stack>
          <Title light>{slide.title}</Title>
          <Lines items={slide.bullets} light />
        </Stack>
      )
  }
  return (
    <figure
      aria-label={`Slide ${index} of ${total}: ${slide.title}`}
      className={cn('@container min-w-0', className)}
      style={{ containerType: 'inline-size' }}
    >
      <div
        className={cn(
          'relative aspect-video overflow-hidden rounded-2xl border',
          dark ? 'border-transparent bg-ink text-ink-foreground' : 'border-border bg-background',
        )}
      >
        <div className="absolute inset-0">{body}</div>
        {!hideFooter && (
          <figcaption
            className={cn(
              'absolute inset-x-0 bottom-0 flex items-center justify-between',
              dark ? 'text-ink-foreground/70' : 'text-muted-foreground',
            )}
            style={{ fontSize: cq(1.2), padding: `${cq(1.2)} ${cq(4)}` }}
          >
            <span className="flex items-center" style={{ gap: cq(0.6) }}>
              {slide.citations.map((n) => (
                <CitationChip key={n} n={n} onClick={onCitationClick ? () => onCitationClick(n) : undefined} />
              ))}
            </span>
            <span className="tabular-nums">
              {index} / {total}
            </span>
          </figcaption>
        )}
      </div>
    </figure>
  )
}

export const SlideCanvas = memo(SlideCanvasImpl)
