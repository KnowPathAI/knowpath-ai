import { useEffect, useRef, useState } from 'react'
import { ArrowUp, CircleAlert, CircleCheck, CircleHelp, History, Loader2, Sparkles } from 'lucide-react'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Textarea } from '@/components/ui/input'
import { feynmanTopics, type StudyTopic } from '@/mocks/study'
import { StudySource } from '../StudySource'
import { useStudy } from '../StudySession'
import { usePath } from '../path-context'
import { timeAgo } from '../study-kinds'

type Message = { id: number; role: 'user' | 'ai'; text: string; review?: boolean; custom?: boolean }

const STEPS = ['Preparing sample feedback']
const STEP_MS = 650

const FEEDBACK = {
  Correct: { icon: CircleCheck, tone: 'text-success' },
  Missing: { icon: CircleHelp, tone: 'text-warning' },
  Incorrect: { icon: CircleAlert, tone: 'text-danger' },
} as const

// ChatGPT-style Feynman coach. Feedback is fixed sample data, and the screen says so.
export function ExplainPhase({ topic, title }: { topic: StudyTopic; title: string }) {
  const { path, itemId } = usePath()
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
    setMessages((old) => [...old, { id: old.length, role: 'ai', text: '', review: true, custom: last !== data.answer }])
    session.addExplanation(key, { at: Date.now(), score: right, total: data.feedback.length, text: last })
    session.log({
      kind: 'explain',
      pathId: path.id,
      topic,
      name: title,
      detail: 'Viewed sample feedback',
      itemId,
    })
  }

  useEffect(() => {
    if (step < 0) return
    const timer = setTimeout(() => (step + 1 < STEPS.length ? setStep(step + 1) : finish()), STEP_MS)
    return () => clearTimeout(timer)
  }, [step]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    end.current?.scrollIntoView?.({ block: 'end', behavior: 'instant' })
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
          <p className="basis-full text-xs leading-relaxed text-muted-foreground">
            Feedback refers to the prepared sample. Your own explanation is kept as a draft, not graded.
          </p>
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
          <ol
            aria-label="Conversation"
            className="mx-auto grid min-w-0 max-w-3xl grid-cols-1 gap-6 py-6 [overflow-wrap:anywhere]"
          >
            {messages.map((message) =>
              message.role === 'user' ? (
                <li key={message.id} className="flex justify-end">
                  <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-rail px-4 py-3 text-sm leading-relaxed [overflow-wrap:anywhere]">
                    {message.text}
                  </p>
                </li>
              ) : (
                <li key={message.id} className="flex gap-4">
                  <Avatar />
                  <div className="grid min-w-0 flex-1 gap-4 pt-0.5 text-base leading-7">
                    {message.review ? (
                      <Review
                        topic={topic}
                        custom={message.custom ?? false}
                        onAgain={() => {
                          setDraft('')
                          document.getElementById('feynman-draft')?.focus()
                        }}
                      />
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
                  <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Icon icon={Loader2} className="animate-spin" />
                    Preparing sample feedback…
                  </p>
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
              id="feynman-draft"
              aria-label="Your explanation"
              maxLength={4000}
              value={draft}
              disabled={thinking}
              placeholder="Explain it in your own words…"
              className="field-sizing-content max-h-48 min-h-11 resize-none overflow-y-auto border-0 bg-transparent px-0 py-2.5 text-base shadow-none [scrollbar-width:thin] focus-visible:ring-0"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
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
    return (
      <section
        aria-label="Sample review"
        className="grid min-w-0 gap-4 rounded-2xl border border-border p-4 text-sm leading-relaxed sm:p-5 [overflow-wrap:anywhere]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Sample review</h2>
          <span className="text-xs text-muted-foreground">
            Sample: {right} of {total} ideas correct
          </span>
        </div>
        <details className="rounded-lg bg-surface p-3">
          <summary className="cursor-pointer font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
            Sample explanation being reviewed
          </summary>
          <p className="pt-2 text-muted-foreground">{data.answer}</p>
        </details>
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
                    <span className={style.tone}>
                      {item.label === 'Correct' ? 'Keep' : item.label === 'Missing' ? 'Add' : 'Revisit'}
                    </span>{' '}
                    · {item.title}
                  </p>
                  <p className="text-muted-foreground">{item.text}</p>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <StudySource topic={topic} />
          <Button variant="outline" size="sm" className="w-fit" onClick={onAgain}>
            Explain it again
          </Button>
        </div>
      </section>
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
        <p className="text-sm text-muted-foreground">
          Drafts from this session appear here. Sample feedback is not a grade for your text.
        </p>
      ) : (
        <ol className="grid gap-2">
          {history.map((attempt) => (
            <li key={attempt.at} className="grid gap-1 rounded-xl border border-border p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">Draft · sample feedback</span>
                <span className="text-xs text-muted-foreground">{timeAgo(attempt.at)}</span>
              </div>
              <p className="line-clamp-2 text-muted-foreground [overflow-wrap:anywhere]">{attempt.text}</p>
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
