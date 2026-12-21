import { RotateCw } from 'lucide-react'
import { cn } from 'cn'
import { Icon } from '@/components/ui/icon'
import type { StudyTopic } from '@/mocks/study'
import { studySources } from '@/mocks/study'
import { StudySource } from './StudySource'

// Two faces stacked in one grid cell so the card keeps the height of the taller face.
export function FlipCard({
  topic,
  front,
  back,
  flipped,
  animated = true,
  onFlip,
}: {
  topic: StudyTopic
  front: string
  back: string
  flipped: boolean
  animated?: boolean
  onFlip: () => void
}) {
  return (
    <div className="[perspective:1600px]">
      <div
        data-flip-card={animated ? 'on' : 'off'}
        className={cn(
          'relative grid min-h-96 duration-700 ease-in-out will-change-transform [transform-style:preserve-3d] sm:min-h-[26rem]',
          animated && 'transition-transform',
          flipped && '[transform:rotateY(180deg)]',
        )}
      >
        <button
          type="button"
          aria-label="Show answer"
          aria-hidden={flipped}
          tabIndex={flipped ? -1 : 0}
          onClick={onFlip}
          className="col-start-1 row-start-1 grid content-between gap-6 rounded-3xl border border-border bg-background p-8 text-left shadow-card outline-none [backface-visibility:hidden] focus-visible:ring-2 focus-visible:ring-ring/40 sm:p-10"
        >
          <span className="text-sm font-medium text-muted-foreground">{studySources[topic].title}</span>
          <span className="text-3xl leading-snug font-semibold sm:text-4xl">{front}</span>
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon icon={RotateCw} />
            Click or press Space to flip
          </span>
        </button>
        <div
          aria-hidden={!flipped}
          inert={!flipped}
          onClick={onFlip}
          className="col-start-1 row-start-1 grid cursor-pointer content-between gap-6 rounded-3xl border-2 border-primary bg-primary-soft p-8 [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-10"
        >
          <span className="text-sm font-medium text-primary">Answer</span>
          <span className="text-3xl leading-snug font-semibold sm:text-4xl">{back}</span>
          <span onClick={(event) => event.stopPropagation()}>
            <StudySource topic={topic} />
          </span>
        </div>
      </div>
    </div>
  )
}
