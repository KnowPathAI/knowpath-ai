import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, Layers, RotateCcw, Shuffle } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Tooltip } from '@/components/ui/tooltip'
import { studyFlashcards, type StudyTopic } from '@/mocks/study'
import { FlipCard } from '../FlipCard'
import { useStudy } from '../StudySession'
import { usePath } from '../path-context'

// Plain flashcards: flip to see the answer, Next moves on. No grading.
export function CardsPhase({ step, title, onDone }: { step: StudyTopic; title: string; onDone: () => void }) {
  const { path, itemId } = usePath()
  const session = useStudy()
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [animated, setAnimated] = useState(true)
  const [order, setOrder] = useState<string[] | null>(null)
  const deck = studyFlashcards.filter((card) => card.topic === step)
  const cards = order ? order.map((id) => deck.find((card) => card.id === id)!) : deck
  const shuffle = () => {
    const ids = deck.map((card) => card.id)
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[ids[i], ids[j]] = [ids[j], ids[i]]
    }
    setOrder(ids)
    setIndex(0)
    setFlipped(false)
  }
  const card = cards[index]

  const go = (to: number) => {
    if (card && to > index) session.review(card.id, 'Good')
    if (to === cards.length)
      session.log({
        kind: 'cards',
        pathId: path.id,
        topic: step,
        name: title,
        detail: `Viewed ${cards.length} cards`,
        itemId,
      })
    setIndex(to)
    setFlipped(false)
  }

  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const target = document.activeElement
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.closest('[role=dialog]')
      )
        return
      if (event.key === ' ') {
        if (target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement) return
        event.preventDefault()
        if (card) setFlipped((value) => !value)
      } else if (event.key === 'ArrowRight' && card) go(index + 1)
      else if (event.key === 'ArrowLeft' && card && index > 0) go(index - 1)
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  })

  return (
    <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col gap-6 p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">{title}</h1>
          <p role="status" className="text-sm text-muted-foreground">
            {card ? `Card ${index + 1} of ${cards.length}` : `${cards.length} of ${cards.length} cards viewed`}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Tooltip label="Shuffle">
            <Button variant="ghost" size="icon-sm" aria-label="Shuffle" onClick={shuffle}>
              <Icon icon={Shuffle} />
            </Button>
          </Tooltip>
          <Tooltip label={animated ? 'Flip animation on' : 'Flip animation off'}>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Flip animation"
              aria-pressed={animated}
              onClick={() => setAnimated((value) => !value)}
            >
              <Icon icon={animated ? Eye : EyeOff} />
            </Button>
          </Tooltip>
        </div>
      </header>

      <ol aria-label="Progress" className="flex gap-1.5">
        {cards.map((item, i) => (
          <li
            key={item.id}
            className={cn('h-2 flex-1 rounded-full', i < index ? 'bg-success' : i === index ? 'bg-primary' : 'bg-rail')}
          />
        ))}
      </ol>

      {!card ? (
        <section
          aria-label="Session complete"
          className="grid flex-1 content-center justify-items-center gap-5 py-10 text-center"
        >
          <span className="flex size-16 items-center justify-center rounded-3xl bg-success-soft text-success">
            <Icon icon={Layers} size="lg" />
          </span>
          <div>
            <h2 className="text-2xl font-bold">All cards viewed</h2>
            <p className="mt-1 text-sm text-muted-foreground">You went through the whole deck.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={onDone}>
              <Icon icon={ArrowRight} />
              Continue to quiz
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setIndex(0)
                setFlipped(false)
              }}
            >
              <Icon icon={RotateCcw} />
              Study again
            </Button>
          </div>
        </section>
      ) : (
        <>
          <FlipCard
            key={card.id}
            topic={card.topic}
            front={card.front}
            back={card.back}
            flipped={flipped}
            animated={animated}
            onFlip={() => setFlipped((value) => !value)}
          />
          <div className="flex items-center justify-between gap-3">
            <Button variant="outline" disabled={index === 0} onClick={() => go(index - 1)}>
              <Icon icon={ArrowLeft} />
              Previous
            </Button>
            <Button onClick={() => go(index + 1)}>
              {index === cards.length - 1 ? 'Finish' : 'Next'}
              <Icon icon={ArrowRight} />
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
