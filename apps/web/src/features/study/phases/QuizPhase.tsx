import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { studyQuizzes, studySources, type QuizQuestion, type StudyTopic } from '@/mocks/study'
import { StudySource } from '../StudySource'
import { useStudy } from '../StudySession'
import { usePath } from '../path-context'
import { MatchAnswer } from './MatchAnswer'
import { ScoreRing } from '../ScoreRing'
import { Badge } from '@/components/ui/badge'

export function QuizPhase({ title }: { title: string }) {
  const { path, step, itemId } = usePath()
  const session = useStudy()
  const [run, setRun] = useState<{ key: number; only: number[] | null }>({ key: 0, only: null })
  const all = studyQuizzes[step]
  const questions = run.only ? run.only.map((i) => all[i]) : all
  return (
    <Attempt
      key={path.id + step + run.key}
      topic={step}
      questions={questions}
      indexes={run.only ?? all.map((_, i) => i)}
      graded={run.only === null}
      threshold={path.threshold}
      bestScore={session.scores[path.id + ':' + step] ?? 0}
      onFinish={(score) => {
        if (run.only !== null) return
        session.recordScore(path.id + ':' + step, score)
        session.log({ kind: 'quiz', pathId: path.id, topic: step, name: title, detail: `Scored ${score}%`, itemId })
      }}
      onRetry={() => setRun((old) => ({ key: old.key + 1, only: null }))}
      onPractice={(only) => setRun((old) => ({ key: old.key + 1, only }))}
    />
  )
}

type Given = { text: string; ok: boolean; correct: string }

const norm = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ')

function correctText(q: QuizQuestion) {
  if (q.type === 'choice') return q.options[q.correct]
  if (q.type === 'truefalse') return q.answer ? 'True' : 'False'
  if (q.type === 'fill') return q.answers[0]
  return q.pairs.map((p) => `${p.term} → ${p.definition}`).join('; ')
}

function Attempt({
  topic,
  questions,
  indexes,
  graded,
  threshold,
  bestScore,
  onFinish,
  onRetry,
  onPractice,
}: {
  topic: StudyTopic
  questions: QuizQuestion[]
  indexes: number[]
  graded: boolean
  threshold: number
  bestScore: number
  onFinish: (score: number, missed: QuizQuestion[]) => void
  onRetry: () => void
  onPractice: (only: number[]) => void
}) {
  const { path, progress } = usePath()
  const [index, setIndex] = useState(0)
  const [given, setGiven] = useState<(Given | undefined)[]>([])
  const [done, setDone] = useState(false)
  const resultStart = useRef<HTMLElement>(null)
  const resultHeading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (!done) return
    resultStart.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    resultHeading.current?.focus({ preventScroll: true })
  }, [done])
  const question = questions[index]
  const result = given[index]
  const last = index === questions.length - 1
  const right = given.filter((g) => g?.ok).length
  const score = Math.round((right / questions.length) * 100)

  const submit = (text: string, ok: boolean) => {
    if (result) return
    setGiven((old) => {
      const next = [...old]
      next[index] = { text, ok, correct: correctText(question) }
      return next
    })
  }
  const advance = () => {
    if (!result) return
    if (!last) return setIndex(index + 1)
    onFinish(
      score,
      questions.filter((_, i) => !given[i]?.ok),
    )
    setDone(true)
  }

  if (done) {
    const wrong = indexes.filter((_, i) => !given[i]?.ok)
    const pass = score >= threshold
    return (
      <div className="mx-auto grid w-full max-w-3xl gap-8 px-4 py-8 sm:px-8">
        <section
          ref={resultStart}
          aria-label="Quiz result"
          className="grid min-w-0 gap-6 rounded-2xl border border-border bg-surface p-5 sm:p-8 [&_button]:max-w-full [&_button]:whitespace-normal [&_a]:max-w-full [&_a]:whitespace-normal"
        >
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <ScoreRing value={score} pass={pass} className="size-28 shrink-0" />
            <div className="grid min-w-0 flex-1 gap-2">
              <p className="text-sm font-medium text-muted-foreground">
                {graded ? 'Attempt complete' : 'Focused practice'}
              </p>
              <h1 ref={resultHeading} tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none">
                {!graded ? 'Practice finished' : pass ? 'You know this topic' : 'A few ideas to revisit'}
              </h1>
              <p className="text-muted-foreground">
                {right} of {questions.length} correct · {wrong.length} to review
              </p>
            </div>
          </div>
          <div role="status" className="grid gap-2 border-t border-border pt-4 text-sm">
            {!graded ? (
              <p>Practice does not change your score. Take the full quiz to update your best.</p>
            ) : (
              <>
                <p>
                  {progress.percent === 100
                    ? 'Path complete. Every topic has a passing score.'
                    : bestScore >= threshold
                      ? 'Topic complete. Your best score keeps this topic completed.'
                      : `Reach ${threshold}% to complete this topic. All library items are open.`}
                </p>
                <p className="text-muted-foreground">
                  This attempt: <strong className="font-semibold text-foreground">{score}%</strong> · Best score:{' '}
                  <strong className="font-semibold text-foreground">{bestScore}%</strong>
                </p>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {wrong.length > 0 && (
              <Button onClick={() => onPractice(wrong)}>
                <Icon icon={RotateCcw} />
                Practice {wrong.length} missed
              </Button>
            )}
            <Button variant={wrong.length > 0 ? 'outline' : 'primary'} onClick={onRetry}>
              Try again
            </Button>
            <Button variant="ghost" asChild>
              <Link to={`/study/paths/${path.id}/learn`}>
                Back to library
                <Icon icon={ArrowRight} />
              </Link>
            </Button>
          </div>
        </section>
        <Review questions={questions} given={given} topic={topic} />
      </div>
    )
  }

  return (
    <div className="mx-auto grid w-full max-w-3xl content-start gap-8 px-4 py-6 sm:px-8 sm:py-10">
      <header className="flex items-center gap-4">
        <Link
          to={`/study/paths/${path.id}/learn`}
          aria-label="Leave quiz"
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-rail hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <Icon icon={X} />
        </Link>
        <div
          role="progressbar"
          aria-label="Quiz progress"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={given.filter(Boolean).length}
          className="h-3 flex-1 overflow-hidden rounded-full bg-rail"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${(given.filter(Boolean).length / questions.length) * 100}%` }}
          />
        </div>
        <p className="font-medium text-muted-foreground tabular-nums">
          {index + 1} / {questions.length}
        </p>
      </header>

      <div className="grid justify-items-center gap-3 rounded-3xl border border-border bg-surface px-6 py-10 text-center sm:py-14">
        <p className="text-sm font-medium text-muted-foreground">
          {studySources[topic].title}
          {!graded && ' · Practice'}
        </p>
        <h1 className="max-w-xl text-2xl leading-snug font-semibold sm:text-3xl">
          {question.type === 'fill' ? question.prompt.replace('____', '＿＿＿＿') : question.prompt}
        </h1>
        <p className="text-sm text-muted-foreground">{hint(question)}</p>
      </div>

      <Answer key={index} question={question} result={result} submit={submit} />

      {result && <Feedback question={question} result={result} topic={topic} last={last} advance={advance} />}
    </div>
  )
}

function hint(q: QuizQuestion) {
  if (q.type === 'choice') return 'Choose one answer. Keys 1–3 work too.'
  if (q.type === 'truefalse') return 'Press T or F, or click.'
  if (q.type === 'fill') return 'Type the missing word.'
  return 'Pick a term, then its meaning.'
}

// One answer row. Colour only shows after the answer is checked.
function rowClass(revealed: boolean, right: boolean, picked: boolean) {
  return cn(
    'flex min-h-16 w-full items-center gap-4 rounded-2xl border-2 border-b-4 px-5 py-4 text-left text-lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 active:translate-y-px disabled:cursor-default',
    !revealed && 'border-border bg-background hover:border-primary hover:bg-primary-soft/40',
    revealed && right && 'border-success bg-success-soft',
    revealed && picked && !right && 'border-danger bg-danger-soft',
    revealed && !right && !picked && 'border-border bg-background opacity-60',
  )
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-sm font-semibold text-muted-foreground">
      {children}
    </span>
  )
}

function Mark({ revealed, right, picked }: { revealed: boolean; right: boolean; picked: boolean }) {
  if (!revealed || (!right && !picked)) return null
  return <Icon icon={right ? Check : X} className={right ? 'text-success' : 'text-danger'} />
}

function Answer({
  question,
  result,
  submit,
}: {
  question: QuizQuestion
  result?: Given
  submit: (text: string, ok: boolean) => void
}) {
  const [typed, setTyped] = useState('')
  const [picked, setPicked] = useState<number | null>(null)
  const revealed = result !== undefined

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (revealed || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      if (question.type === 'choice') {
        const n = Number(event.key)
        if (n >= 1 && n <= question.options.length) {
          setPicked(n - 1)
          submit(question.options[n - 1], n - 1 === question.correct)
        }
      } else if (question.type === 'truefalse') {
        const k = event.key.toLowerCase()
        if (k === 't' || k === 'f') {
          setPicked(k === 't' ? 1 : 0)
          submit(k === 't' ? 'True' : 'False', (k === 't') === question.answer)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (question.type === 'choice')
    return (
      <div role="group" aria-label="Answers" className="grid gap-3">
        {question.options.map((option, i) => {
          const right = i === question.correct
          return (
            <button
              key={option}
              type="button"
              disabled={revealed}
              onClick={() => {
                setPicked(i)
                submit(option, right)
              }}
              className={rowClass(revealed, right, picked === i)}
            >
              <Key>{i + 1}</Key>
              <span className="min-w-0 flex-1">{option}</span>
              <Mark revealed={revealed} right={right} picked={picked === i} />
            </button>
          )
        })}
      </div>
    )

  if (question.type === 'truefalse')
    return (
      <div role="group" aria-label="Answers" className="grid grid-cols-2 gap-3">
        {(
          [
            ['True', true, 'T'],
            ['False', false, 'F'],
          ] as const
        ).map(([label, value, key]) => {
          const right = value === question.answer
          const isPicked = picked === (value ? 1 : 0)
          return (
            <button
              key={label}
              type="button"
              disabled={revealed}
              onClick={() => {
                setPicked(value ? 1 : 0)
                submit(label, right)
              }}
              className={rowClass(revealed, right, isPicked)}
            >
              <Key>{key}</Key>
              <span className="min-w-0 flex-1 font-medium">{label}</span>
              <Mark revealed={revealed} right={right} picked={isPicked} />
            </button>
          )
        })}
      </div>
    )

  if (question.type === 'fill')
    return (
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          if (!typed.trim() || revealed) return
          submit(
            typed.trim(),
            question.answers.some((a) => norm(a) === norm(typed)),
          )
        }}
      >
        <Input
          aria-label="Your answer"
          autoFocus
          autoComplete="off"
          value={typed}
          disabled={revealed}
          onChange={(event) => setTyped(event.target.value)}
          className={cn(
            'min-w-0 flex-1 basis-60',
            revealed && (result?.ok ? 'border-success bg-success-soft' : 'border-danger bg-danger-soft'),
          )}
          placeholder="Type your answer"
        />
        {!revealed && (
          <Button type="submit" disabled={!typed.trim()}>
            Check
          </Button>
        )}
      </form>
    )

  return <MatchAnswer question={question} revealed={revealed} submit={submit} />
}

// Shown under the answers once they are checked, so nothing covers the question.
function Feedback({
  question,
  result,
  topic,
  last,
  advance,
}: {
  question: QuizQuestion
  result: Given
  topic: StudyTopic
  last: boolean
  advance: () => void
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key !== 'Enter' ||
        event.target instanceof HTMLButtonElement ||
        event.target instanceof HTMLAnchorElement
      )
        return
      event.preventDefault()
      advance()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return (
    <div className="grid gap-4">
      <div
        role="status"
        className={cn(
          'grid gap-2 rounded-xl border border-l-4 bg-background p-4',
          result.ok ? 'border-l-success' : 'border-l-danger',
        )}
      >
        <p className={cn('flex items-center gap-2 font-semibold', result.ok ? 'text-success' : 'text-danger')}>
          <Icon icon={result.ok ? Check : X} />
          {result.ok ? 'Correct' : 'Not quite'}
        </p>
        {!result.ok && (
          <p className="text-sm">
            <span className="text-muted-foreground">Correct answer: </span>
            <span className="font-medium">{result.correct}</span>
          </p>
        )}
        <p className="text-sm text-muted-foreground">{question.explanation}</p>
        <StudySource topic={topic} />
      </div>
      <Button autoFocus onClick={advance} className="w-fit justify-self-end">
        {last ? 'See result' : 'Continue'}
        <Icon icon={ArrowRight} />
      </Button>
    </div>
  )
}

function Review({
  questions,
  given,
  topic,
}: {
  questions: QuizQuestion[]
  given: (Given | undefined)[]
  topic: StudyTopic
}) {
  const [filter, setFilter] = useState<'all' | 'missed'>('all')
  const missed = given.filter((g) => !g?.ok).length
  return (
    <section aria-label="Answer review" className="grid min-w-0 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Your answers</h2>
        <div role="group" aria-label="Filter answers" className="flex min-w-0 flex-wrap gap-1">
          <Button
            variant={filter === 'all' ? 'soft' : 'ghost'}
            size="sm"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            All ({questions.length})
          </Button>
          <Button
            variant={filter === 'missed' ? 'soft' : 'ghost'}
            size="sm"
            aria-pressed={filter === 'missed'}
            onClick={() => setFilter('missed')}
          >
            Missed ({missed})
          </Button>
        </div>
      </div>
      {filter === 'missed' && missed === 0 && (
        <p className="rounded-xl bg-success-soft p-4 text-sm text-success">No missed questions in this attempt.</p>
      )}
      <ol className="grid min-w-0 gap-3">
        {questions.map((q, i) =>
          filter === 'missed' && given[i]?.ok ? null : (
            <ReviewCard key={q.prompt} n={i + 1} q={q} g={given[i]} topic={topic} />
          ),
        )}
      </ol>
    </section>
  )
}

function ReviewCard({ n, q, g, topic }: { n: number; q: QuizQuestion; g?: Given; topic: StudyTopic }) {
  return (
    <li className="grid min-w-0 gap-4 rounded-xl border border-border p-4 sm:p-5 [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Question {n} ·{' '}
          {q.type === 'truefalse'
            ? 'True or false'
            : q.type === 'fill'
              ? 'Fill in'
              : q.type === 'match'
                ? 'Match pairs'
                : 'Multiple choice'}
        </span>
        <Badge tone={g?.ok ? 'success' : 'danger'}>
          <Icon icon={g?.ok ? Check : X} className="size-3.5" />
          {g?.ok ? 'Correct' : 'Incorrect'}
        </Badge>
      </div>
      <h3 className="font-semibold">{q.prompt.replace('____', '[blank]')}</h3>
      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <div className="grid content-start gap-1 rounded-lg bg-surface p-3">
          <p className="text-xs font-medium text-muted-foreground">Your answer</p>
          <AnswerText text={g?.text ?? ''} />
        </div>
        {!g?.ok && (
          <div className="grid content-start gap-1 rounded-lg bg-success-soft p-3">
            <p className="text-xs font-medium text-success">Correct answer</p>
            <AnswerText text={g?.correct ?? ''} />
          </div>
        )}
      </div>
      <details className="group border-t border-border pt-3 text-sm">
        <summary className="w-fit cursor-pointer rounded-sm font-medium text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
          Why this answer?
        </summary>
        <div className="grid gap-2 pt-3 text-muted-foreground">
          <p>{q.explanation}</p>
          <StudySource topic={topic} />
        </div>
      </details>
    </li>
  )
}

function AnswerText({ text }: { text: string }) {
  const parts = text.split('; ')
  return parts.length > 1 ? (
    <ul className="grid gap-2">
      {parts.map((part) => (
        <li key={part}>{part}</li>
      ))}
    </ul>
  ) : (
    <p>{text}</p>
  )
}
