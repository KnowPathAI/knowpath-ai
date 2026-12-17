import { CitationChip } from './citation-chip'

// A 16:9 slide as it will be exported. Content comes from props; clicking a chip reports the citation number.
export function SlidePreview({
  index,
  total,
  title,
  bullets,
  citations,
  onCitationClick,
}: {
  index: number
  total: number
  title: string
  bullets: string[]
  citations: number[]
  onCitationClick?: (n: number) => void
}) {
  return (
    <figure
      aria-label={`Slide ${index} of ${total}: ${title}`}
      className="relative flex aspect-video min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary-soft via-background to-background p-6 sm:p-10"
    >
      <span className="absolute inset-y-0 left-0 w-1.5 bg-primary" aria-hidden />
      <h3 className="text-2xl leading-tight font-bold tracking-tight sm:text-3xl">{title}</h3>
      <ul className="mt-4 grid list-disc gap-2 pl-5 text-sm sm:mt-6 sm:gap-3 sm:text-lg">
        {bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
      <figcaption className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          Sources
          {citations.map((n) => (
            <CitationChip key={n} n={n} onClick={onCitationClick ? () => onCitationClick(n) : undefined} />
          ))}
        </span>
        <span>
          {index} / {total}
        </span>
      </figcaption>
    </figure>
  )
}
