import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Check, CircleAlert, CircleCheck, CircleHelp, History, Loader2, Sparkles } from 'lucide-react'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/input'
import { feynmanTopics, type StudyTopic } from '@/mocks/study'
import { StudySource } from '../StudySource'
import { useStudy } from '../StudySession'
import { usePath } from '../path-context'
import { timeAgo } from '../study-kinds'

type Message = { id: number; role: 'user' | 'ai'; text: string; review?: boolean }

const STEPS = ['Reading your explanation', 'Checking it against the wiki source', 'Writing feedback']
const STEP_MS = 650

const FEEDBACK = {
  Correct: { icon: CircleCheck, tone: 'text-success' },
  Missing: { icon: CircleHelp, tone: 'text-warning' },
  Incorrect: { icon: CircleAlert, tone: 'text-danger' },
} as const

// ChatGPT-style Feynman coach. Feedback is fixed sample data, and the screen says so.
export function ExplainPhase({ topic, title }: { topic: StudyTopic; title: string }) {
  const { path } = usePath()
  const session = useStudy()
  const key = path.id + ':' + topic
  const history = session.explanations[key] ?? []
  const data = feynmanTopics[topic]
  const right = data.feedback.filter((item) => item.label === 'Correct').length
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, role: 'ai', text: data.prompt + ' Use your own words, as if teaching a friend.' },
  ])
  const [draft, setDraft] = useState('')
  const [step, setStep] = useState(-1)
  const [last, setLast] = useState('')
  const [showHistory, setShowHistory] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const thinking = step >= 0 && step < STEPS.length

  // Review finished: keep it in the history and the activity feed once.
  const finish = () => {
    setStep(-1)
    setMessages((old) => [...old, { id: old.length, role: 'ai', text: '', review: true }])
    session.addExplanation(key, { at: Date.now(), score: right, total: data.feedback.length, text: last })
    session.log({
      kind: 'explain',
      pathId: path.id,
      topic,
      name: title,
      detail: `Understood ${right} of ${data.feedback.length} ideas`,
    })
  }

  useEffect(() => {
    if (step < 0) return
    const timer = setTimeout(() => (step + 1 < STEPS.length ? setStep(step + 1) : finish()), STEP_MS)
    return () => clearTimeout(timer)
  }, [step]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    end.current?.scrollIntoView?.({ block: 'end', behavior: 'smooth' })
  }, [messages.length, step])

  const send = () => {
    const text = draft.trim()
    if (!text || thinking) return
    setMessages((old) => [...old, { id: old.length, role: 'user', text }])
    setLast(text)
    setDraft('')
    setStep(0)
  }

  return (
    <div className="flex h-full min-h-0">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-8">
          <h1 className="min-w-0 basis-full truncate font-semibold sm:flex-1 sm:basis-auto">{title}</h1>
          <Badge tone="info">Sample feedback</Badge>
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={showHistory}
            onClick={() => setShowHistory(!showHistory)}
            className="lg:hidden"
          >
            <Icon icon={History} />
            History ({history.length})
          </Button>
        </header>

        {showHistory && (
          <div className="border-y border-border px-4 py-3 lg:hidden">
            <Attempts history={history} />
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-8">
          <ol aria-label="Conversation" className="mx-auto grid max-w-3xl gap-8 py-6">
            {messages.map((message) =>
              message.role === 'user' ? (
                <li key={message.id} className="flex justify-end">
                  <p className="max-w-[85%] rounded-3xl bg-rail px-5 py-3 text-base leading-7">{message.text}</p>
                </li>
              ) : (
                <li key={message.id} className="flex gap-4">
                  <Avatar />
                  <div className="grid min-w-0 flex-1 gap-4 pt-0.5 text-base leading-7">
                    {message.review ? (
                      <Review topic={topic} custom={last !== data.answer} onAgain={() => setDraft('')} />
                    ) : (
                      <>
                        <p>{message.text}</p>
                        {message.id === 0 && messages.length === 1 && (
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-auto max-w-full whitespace-normal py-1.5 text-left"
                              onClick={() => setDraft(data.answer)}
                            >
                              Use the sample explanation
                            </Button>
                            <StudySource topic={topic} />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </li>
              ),
            )}

            {step >= 0 && (
              <li className="flex gap-4">
                <Avatar />
                <div className="min-w-0 flex-1 pt-0.5">
                  <details open className="rounded-xl border border-border bg-surface text-sm">
                    <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
                      <Icon icon={Loader2} className="animate-spin" />
                      Reviewing your explanation…
                    </summary>
                    <ol className="grid gap-1.5 border-t border-border px-3 py-2">
                      {STEPS.map((label, index) => (
                        <li
                          key={label}
                          className={cn('flex items-center gap-2', index > step && 'text-muted-foreground/60')}
                        >
                          <Icon
                            icon={index < step ? Check : Loader2}
                            className={cn('size-3.5', index === step && 'animate-spin', index > step && 'opacity-30')}
                          />
                          {label}
                        </li>
                      ))}
                    </ol>
                  </details>
                </div>
              </li>
            )}
            <div ref={end} />
          </ol>
        </div>

        <form
          className="shrink-0 px-4 pt-2 pb-4 sm:px-8"
          onSubmit={(event) => {
            event.preventDefault()
            send()
          }}
        >
          <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-3xl bg-rail p-2 pl-4 focus-within:ring-2 focus-within:ring-ring/30">
            <Textarea
              aria-label="Your explanation"
              value={draft}
              disabled={thinking}
              placeholder="Explain it in your own words…"
              className="field-sizing-content max-h-48 min-h-11 resize-none overflow-y-auto border-0 bg-transparent px-0 py-2.5 text-base shadow-none [scrollbar-width:thin] focus-visible:ring-0"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  send()
                }
              }}
            />
            <Button
              type="submit"
              size="icon"
              aria-label="Send explanation"
              disabled={!draft.trim() || thinking}
              className="rounded-full"
            >
              <Icon icon={ArrowUp} />
            </Button>
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">Enter to send · Shift + Enter for a new line</p>
        </form>
      </div>

      <aside aria-label="Past explanations" className="hidden w-72 shrink-0 border-l border-border p-4 lg:block">
        <Attempts history={history} />
      </aside>
    </div>
  )

  function Review({ topic, custom, onAgain }: { topic: StudyTopic; custom: boolean; onAgain: () => void }) {
    const total = data.feedback.length
    const gaps = data.feedback.filter((item) => item.label !== 'Correct')
    return (
      <div className="grid gap-4">
        <details className="rounded-xl border border-border bg-surface text-sm">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
            <Icon icon={Check} />
            Reviewed in 3 steps
          </summary>
          <ol className="grid gap-1.5 border-t border-border px-3 py-2 text-muted-foreground">
            {STEPS.map((label) => (
              <li key={label} className="flex items-center gap-2">
                <Icon icon={Check} className="size-3.5" />
                {label}
              </li>
            ))}
          </ol>
        </details>

        <div className="grid gap-2 rounded-2xl border border-border p-4">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-semibold">Understanding</p>
            <p className="text-sm text-muted-foreground">
              {right} of {total} ideas right
            </p>
          </div>
          <Progress value={(right / total) * 100} aria-label="Understanding" className="h-2" />
        </div>

        {custom && (
          <p className="text-sm text-muted-foreground">
            Your own text is not graded yet. Below is the prepared feedback for the sample explanation.
          </p>
        )}
        <ul className="grid gap-3">
          {data.feedback.map((item) => {
            const style = FEEDBACK[item.label]
            return (
              <li key={item.label} className="flex gap-3">
                <Icon icon={style.icon} className={cn('mt-1 shrink-0', style.tone)} />
                <div className="min-w-0">
                  <p className="font-medium">
                    {item.label} · {item.title}
                  </p>
                  <p className="text-muted-foreground">{item.text}</p>
                  <StudySource topic={topic} />
                </div>
              </li>
            )
          })}
        </ul>
        {gaps.length > 0 && <p>Next, review {gaps.map((item) => item.title.toLowerCase()).join(' and ')}.</p>}
        <Button variant="outline" className="w-fit" onClick={onAgain}>
          Explain it again
        </Button>
      </div>
    )
  }
}

function Attempts({ history }: { history: { at: number; score: number; total: number; text: string }[] }) {
  return (
    <section className="grid gap-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <Icon icon={History} className="text-muted-foreground" />
        Past explanations
      </h2>
      {history.length === 0 ? (
        <p className="text-sm text-muted-foreground">Your attempts and scores show up here.</p>
      ) : (
        <ol className="grid gap-2">
          {history.map((attempt) => (
            <li key={attempt.at} className="grid gap-1 rounded-xl border border-border p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">
                  {attempt.score}/{attempt.total} ideas
                </span>
                <span className="text-xs text-muted-foreground">{timeAgo(attempt.at)}</span>
              </div>
              <p className="line-clamp-2 text-muted-foreground">{attempt.text}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function Avatar() {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-type-concept/15 text-type-concept">
      <Icon icon={Sparkles} />
    </span>
  )
}
