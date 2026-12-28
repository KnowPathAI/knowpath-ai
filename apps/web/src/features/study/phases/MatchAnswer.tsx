import { useMemo, useState } from 'react'
import { Check, Link2, RotateCcw, X } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import type { QuizQuestion } from '@/mocks/study'

export function MatchAnswer({
  question,
  revealed,
  submit,
}: {
  question: Extract<QuizQuestion, { type: 'match' }>
  revealed: boolean
  submit: (text: string, ok: boolean) => void
}) {
  const [selected, setSelected] = useState<number | null>(null)
  const [pairs, setPairs] = useState<Record<number, number>>({})
  const order = useMemo(() => question.pairs.map((_, i) => (i + 1) % question.pairs.length), [question])
  const owner = (definition: number) =>
    Object.keys(pairs)
      .map(Number)
      .find((key) => pairs[key] === definition)
  const assign = (definition: number) => {
    if (selected === null) return
    setPairs((old) => {
      const next = Object.fromEntries(
        Object.entries(old).filter(([key, value]) => Number(key) !== selected && value !== definition),
      )
      return { ...next, [selected]: definition }
    })
    setSelected(null)
  }
  const linked = Object.keys(pairs).length
  return (
    <section aria-label="Match pairs" className="grid min-w-0 gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-sm text-muted-foreground">
          {revealed
            ? 'Your matches'
            : selected === null
              ? `${linked} of ${question.pairs.length} paired · choose a term`
              : `Choose a meaning for ${question.pairs[selected].term}`}
        </p>
        {!revealed && (
          <Button
            variant="ghost"
            size="sm"
            disabled={!linked}
            onClick={() => {
              setPairs({})
              setSelected(null)
            }}
          >
            <Icon icon={RotateCcw} />
            Reset pairs
          </Button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div role="group" aria-label="Terms" className="grid content-start gap-2">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground">TERM</p>
          {question.pairs.map((pair, i) => (
            <button
              key={pair.term}
              type="button"
              disabled={revealed}
              aria-pressed={selected === i}
              onClick={() => setSelected(i)}
              className={cn(
                'flex min-h-16 min-w-0 items-center gap-3 rounded-xl border p-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40',
                selected === i ? 'border-primary bg-primary-soft' : 'border-border bg-background hover:bg-surface',
              )}
            >
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-lg text-sm font-semibold',
                  pairs[i] !== undefined ? 'bg-primary text-primary-foreground' : 'bg-rail text-muted-foreground',
                )}
              >
                {String.fromCharCode(65 + i)}
              </span>
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{pair.term}</span>
              {pairs[i] !== undefined && <Icon icon={Link2} className="shrink-0 text-primary" />}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Meanings" className="grid content-start gap-2">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground">MEANING</p>
          {order.map((definition) => {
            const who = owner(definition)
            return (
              <button
                key={definition}
                type="button"
                disabled={revealed || selected === null}
                onClick={() => assign(definition)}
                className={cn(
                  'flex min-h-16 min-w-0 items-center gap-3 rounded-xl border p-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40',
                  who !== undefined ? 'border-primary/40 bg-primary-soft/30' : 'border-border bg-background',
                  selected !== null && 'hover:border-primary hover:bg-primary-soft',
                )}
              >
                <span
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-lg text-sm font-semibold',
                    who !== undefined ? 'bg-primary text-primary-foreground' : 'bg-rail text-muted-foreground',
                  )}
                >
                  {who === undefined ? '–' : String.fromCharCode(65 + who)}
                </span>
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{question.pairs[definition].definition}</span>
              </button>
            )
          })}
        </div>
      </div>
      {linked > 0 && (
        <div className="grid gap-3 rounded-xl bg-surface p-4">
          <h2 className="text-sm font-semibold">
            {revealed ? 'Pair-by-pair feedback' : 'Your pairs · select a term again to change it'}
          </h2>
          <ul aria-label="Selected pairs" className="grid gap-3">
            {question.pairs.map((pair, i) =>
              pairs[i] === undefined ? null : (
                <li key={pair.term} className="grid min-w-0 gap-1 text-sm [overflow-wrap:anywhere]">
                  <span className="flex items-center gap-2 font-medium">
                    <span className="text-primary">{String.fromCharCode(65 + i)}</span>
                    {pair.term}
                    {revealed && (
                      <span
                        className={cn(
                          'ml-auto flex items-center gap-1 text-xs',
                          pairs[i] === i ? 'text-success' : 'text-danger',
                        )}
                      >
                        <Icon icon={pairs[i] === i ? Check : X} className="size-3.5" />
                        {pairs[i] === i ? 'Correct' : 'Incorrect'}
                      </span>
                    )}
                  </span>
                  <span className="pl-5 text-muted-foreground">→ {question.pairs[pairs[i]].definition}</span>
                  {revealed && pairs[i] !== i && <span className="pl-5 text-success">Correct: {pair.definition}</span>}
                </li>
              ),
            )}
          </ul>
        </div>
      )}
      {!revealed && (
        <Button
          className="w-fit"
          disabled={linked !== question.pairs.length}
          onClick={() =>
            submit(
              question.pairs.map((p, i) => `${p.term} → ${question.pairs[pairs[i]].definition}`).join('; '),
              question.pairs.every((_, i) => pairs[i] === i),
            )
          }
        >
          Check
        </Button>
      )}
    </section>
  )
}
