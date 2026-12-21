import { useEffect, useRef, useState } from 'react'
import { BookOpen, BookmarkPlus, Check, ChevronDown, Flag, Lightbulb, Loader2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { qaDocuments, type QaAnswer, type QaStep } from '@/mocks/qa-admin'
import { CitationPopover } from './citation-popover'

const STEP_MS = 800
const WORD_MS = 40
const WORDS_PER_TICK = 2

export function AssistantAvatar() {
  return (
    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-ink-foreground">
      <Icon icon={Sparkles} />
    </span>
  )
}

const docName = (id: string) => qaDocuments.find((d) => d.id === id)?.name ?? id

function StepRow({ step, running }: { step: QaStep; running: boolean }) {
  const thinking = step.tool === 'Thinking'
  return (
    <li className="flex items-start gap-3 text-xs leading-tight text-muted-foreground">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface">
        {running ? (
          <Icon icon={Loader2} size="md" className="animate-spin" />
        ) : (
          <Icon icon={thinking ? Lightbulb : BookOpen} size="md" />
        )}
      </span>
      <span className="min-w-0 pt-0.5">
        {thinking ? (
          <span className="font-medium text-foreground">{running ? 'Thinking…' : 'Thought it through'}</span>
        ) : (
          <>
            {running ? 'Searching' : 'Searched'} with <code className="font-mono font-semibold">{step.tool}</code>
          </>
        )}
        <span className="block truncate italic">“{step.detail}”</span>
        {!running && thinking && step.reasoning && <span className="mt-1 block leading-snug">{step.reasoning}</span>}
        {!running && !thinking && step.passages !== undefined && (
          <span className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-foreground/80">
            <Icon icon={Check} className="text-success" />
            {step.passages} passages in
            {(step.docIds ?? []).map((id) => (
              <span key={id} className="rounded-md bg-surface px-1.5 py-0.5 font-medium">
                {docName(id)}
              </span>
            ))}
          </span>
        )}
      </span>
    </li>
  )
}

// While `live`, the answer writes itself: each step runs and reports, then the text streams in, then the actions appear.
function useLiveProgress(answer: QaAnswer, live: boolean, onDone: () => void) {
  const [live0] = useState(live)
  const total = answer.blocks.reduce((sum, b) => sum + b.text.split(' ').length, 0)
  const [stepsDone, setStepsDone] = useState(live0 ? 0 : answer.steps.length)
  const [words, setWords] = useState(live0 ? 0 : total)
  const finished = stepsDone >= answer.steps.length && words >= total

  useEffect(() => {
    if (!live0 || stepsDone >= answer.steps.length) return
    const id = setTimeout(() => setStepsDone((n) => n + 1), STEP_MS)
    return () => clearTimeout(id)
  }, [live0, stepsDone, answer.steps.length])

  useEffect(() => {
    if (!live0 || stepsDone < answer.steps.length || words >= total) return
    const id = setTimeout(() => setWords((n) => Math.min(total, n + WORDS_PER_TICK)), WORD_MS)
    return () => clearTimeout(id)
  }, [live0, stepsDone, words, total, answer.steps.length])

  // Report completion once, even if the parent re-renders with a new callback.
  const reported = useRef(false)
  const latest = useRef(onDone)
  useEffect(() => {
    latest.current = onDone
  })
  useEffect(() => {
    if (!live0 || !finished || reported.current) return
    reported.current = true
    latest.current()
  }, [live0, finished])

  return { stepsDone, words, finished }
}

export function AnswerView({
  answer,
  note,
  live = false,
  onLiveDone = () => undefined,
  onProgress = () => undefined,
  onSave,
  onReport,
}: {
  answer: QaAnswer
  note?: string
  live?: boolean
  onLiveDone?: () => void
  onProgress?: () => void
  onSave: () => void
  onReport: () => void
}) {
  // Steps are shown while the answer is being written, then fold away. Older answers start folded.
  const [open, setOpen] = useState(live)
  const { stepsDone, words, finished } = useLiveProgress(answer, live, onLiveDone)
  const wasLive = useRef(live)
  useEffect(() => {
    if (wasLive.current && finished) setOpen(false)
  }, [finished])
  const stepsFinished = stepsDone >= answer.steps.length
  // Let the page keep the newest text in view while it grows.
  useEffect(() => {
    if (live) onProgress()
  }, [live, stepsDone, words, onProgress])
  const sources = [...new Set(answer.citations.map((c) => c.docId))]
    .map((id) => ({
      doc: qaDocuments.find((d) => d.id === id),
      citation: answer.citations.find((c) => c.docId === id),
    }))
    .filter(
      (s): s is { doc: (typeof qaDocuments)[number]; citation: (typeof answer.citations)[number] } =>
        !!s.doc && !!s.citation,
    )

  // The index of the first word of each block, so rendering a block never changes shared state.
  const starts: number[] = []
  let sum = 0
  for (const b of answer.blocks) {
    starts.push(sum)
    sum += b.text.split(' ').length
  }
  return (
    <div className="animate-in fade-in flex gap-3 leading-[1.7] duration-500">
      <AssistantAvatar />
      <div className="min-w-0 flex-1 space-y-4 break-words">
        {answer.steps.length > 0 && (
          <div>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              className="flex items-center gap-1.5 rounded-md text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <Icon icon={ChevronDown} className={open ? '' : '-rotate-90'} />
              {open ? 'Hide steps' : `Show steps (${answer.steps.length} searches, ${sources.length} sources)`}
            </button>
            {open && (
              <div className="mt-3 space-y-4">
                <ol aria-label="Steps" className="grid gap-3">
                  {answer.steps.slice(0, stepsDone + 1).map((step, i) => (
                    <StepRow key={`${step.tool}-${step.detail}`} step={step} running={i === stepsDone} />
                  ))}
                </ol>
                {stepsFinished && sources.length > 0 && (
                  <ul aria-label="Sources used" className="animate-in fade-in flex flex-wrap gap-2 duration-300">
                    {sources.map(({ doc }) => (
                      <li key={doc.id}>
                        <div className="rounded-xl border border-border bg-background px-3 py-2 text-left shadow-card">
                          <span className="block text-sm font-semibold">{doc.name}</span>
                          <span className="block text-xs text-muted-foreground">From Uploads</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
        {stepsFinished &&
          answer.blocks.map((block, index) => {
            const parts = block.text.split(' ')
            const shown = Math.max(0, Math.min(parts.length, words - starts[index]))
            if (shown === 0) return null
            const complete = shown === parts.length
            return (
              <p key={block.text}>
                {complete ? block.text : parts.slice(0, shown).join(' ')}
                {!complete && (
                  <span
                    aria-hidden
                    className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-foreground align-middle"
                  />
                )}
                {complete &&
                  block.cites.map((n) => {
                    const citation = answer.citations.find((c) => c.n === n)
                    const doc = qaDocuments.find((d) => d.id === citation?.docId)
                    if (!citation || !doc) return null
                    return <CitationPopover key={n} n={n} doc={doc} chunkId={citation.chunkId} />
                  })}
              </p>
            )
          })}
        {live && !finished && (
          <p role="status" aria-label="Answer in progress" className="sr-only">
            Writing the answer
          </p>
        )}
        {finished && (
          <div className="animate-in fade-in flex flex-wrap items-center gap-2 pt-1 duration-300">
            <Button variant="outline" size="sm" onClick={onSave}>
              <Icon icon={BookmarkPlus} /> Save to wiki
            </Button>
            <Button variant="ghost" size="sm" onClick={onReport}>
              <Icon icon={Flag} /> Report a problem
            </Button>
            {note && (
              <span role="status" className="text-xs text-muted-foreground">
                {note}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
