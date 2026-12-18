// Reference design for SCRUM-311: one slide drawn with plain components, sized with container units so it scales from thumbnail to full screen.
import { memo, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { CitationChip } from '@/components/shared/citation-chip'
import { Icon } from '@/components/ui/icon'
import type { DeckSlide } from '@/mocks/account-generation'
import { cn } from 'cn'

// All sizes use container units (cqw), so a slide looks the same in a thumbnail, a card and the full viewer.
// Editorial style: light large type, lots of white space, no boxes, one accent colour.
const cq = (n: number) => `${n}cqw`

function Chart({ gap = false }: { gap?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 64"
      className="size-full"
      role="img"
      aria-label="Training error falls while validation error rises"
    >
      <line x1="6" y1="58" x2="98" y2="58" className="stroke-foreground/40" strokeWidth="0.35" />
      <line x1="6" y1="6" x2="6" y2="58" className="stroke-foreground/40" strokeWidth="0.35" />
      <path
        d="M6 12 C30 38 50 48 98 52"
        fill="none"
        className="stroke-foreground"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <path
        d="M6 16 C30 40 46 44 62 38 C76 33 88 24 98 12"
        fill="none"
        className="stroke-primary"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      {gap && (
        <>
          <line
            x1="92"
            y1="19"
            x2="92"
            y2="52"
            className="stroke-foreground/60"
            strokeWidth="0.35"
            strokeDasharray="1 1"
          />
          <text x="90" y="38" textAnchor="end" className="fill-foreground" fontSize="3.4">
            gap
          </text>
        </>
      )}
      <circle cx="62" cy="38" r="1.3" className="fill-background stroke-primary" strokeWidth="0.6" />
      <text x="10" y="10" className="fill-foreground" fontSize="3.4">
        training
      </text>
      <text x="70" y="12" className="fill-primary" fontSize="3.4">
        validation
      </text>
      <text x="98" y="63" textAnchor="end" className="fill-muted-foreground" fontSize="3">
        model complexity
      </text>
    </svg>
  )
}

function Net() {
  const cols = [
    [14, 32, 50],
    [10, 24, 38, 52],
    [14, 32, 50],
  ]
  const off = new Set(['1-1', '1-3', '2-0'])
  return (
    <svg viewBox="0 0 100 64" className="size-full" role="img" aria-label="Network with some units switched off">
      {cols.map((col, c) =>
        col.map(
          (y, r) =>
            c < 2 &&
            cols[c + 1]!.map((y2, r2) =>
              !off.has(`${c}-${r}`) && !off.has(`${c + 1}-${r2}`) ? (
                <line
                  key={`${c}${r}${r2}`}
                  x1={18 + c * 32}
                  y1={y}
                  x2={18 + (c + 1) * 32}
                  y2={y2}
                  className="stroke-foreground/25"
                  strokeWidth="0.3"
                />
              ) : null,
            ),
        ),
      )}
      {cols.map((col, c) =>
        col.map((y, r) => (
          <circle
            key={`${c}-${r}`}
            cx={18 + c * 32}
            cy={y}
            r="3.4"
            className={off.has(`${c}-${r}`) ? 'fill-background stroke-foreground/40' : 'fill-foreground'}
            strokeWidth="0.5"
            strokeDasharray={off.has(`${c}-${r}`) ? '1 1' : undefined}
          />
        )),
      )}
    </svg>
  )
}

function Title({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <h3 className={cn('leading-[1.1] font-light tracking-tight', light && 'text-white')} style={{ fontSize: cq(5) }}>
      {children}
    </h3>
  )
}
function Lines({ items, light }: { items: string[]; light?: boolean }) {
  return (
    <ul>
      {items.map((t) => (
        <li
          key={t}
          className={cn(
            'border-t leading-snug',
            light ? 'border-white/20 text-white/90' : 'border-foreground/15 text-foreground',
          )}
          style={{ fontSize: cq(2.1), padding: `${cq(1.3)} 0` }}
        >
          {t}
        </li>
      ))}
    </ul>
  )
}
// Right half of a split slide: a quiet full-height panel that carries the picture.
function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full items-center justify-center bg-rail" style={{ padding: cq(4) }}>
      <div className="size-full">{children}</div>
    </div>
  )
}
function Split({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="grid h-full grid-cols-[1.15fr_1fr]">
      <div className="flex flex-col justify-center" style={{ padding: `${cq(3)} ${cq(4)}`, gap: cq(3) }}>
        {left}
      </div>
      <Panel>{right}</Panel>
    </div>
  )
}
function Stack({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex h-full flex-col justify-center"
      style={{ padding: `${cq(3)} ${cq(4.5)} ${cq(5.5)}`, gap: cq(2.8) }}
    >
      {children}
    </div>
  )
}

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
              { k: 'High bias', t: a!.split(': ')[1]!.replace(/ \(.*\)/, ''), s: 'underfitting' },
              { k: 'High variance', t: b!.split(': ')[1]!.replace(/ \(.*\)/, ''), s: 'overfitting' },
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
            <Icon icon={Check} />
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
                  <Icon icon={Check} />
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
          dark ? 'border-transparent bg-ink text-white' : 'border-border bg-background',
        )}
      >
        <div className="absolute inset-0">{body}</div>
        {!hideFooter && (
          <figcaption
            className={cn(
              'absolute inset-x-0 bottom-0 flex items-center justify-between',
              dark ? 'text-white/70' : 'text-muted-foreground',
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
