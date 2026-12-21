import { useState } from 'react'
import { BookOpen, BookmarkPlus, ChevronDown, Flag, Sparkles, Lightbulb } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { qaDocuments, type QaAnswer } from '@/mocks/qa-admin'
import { CitationPopover } from './citation-popover'

export function AssistantAvatar() {
  return (
    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-ink-foreground">
      <Icon icon={Sparkles} />
    </span>
  )
}

export function AnswerView({
  answer,
  note,
  onViewSource,
  onSave,
  onReport,
}: {
  answer: QaAnswer
  note?: string
  onViewSource: (docId: string, chunkId: string) => void
  onSave: () => void
  onReport: () => void
}) {
  const [open, setOpen] = useState(true)
  const sources = [...new Set(answer.citations.map((c) => c.docId))]
    .map((id) => ({
      doc: qaDocuments.find((d) => d.id === id),
      citation: answer.citations.find((c) => c.docId === id),
    }))
    .filter(
      (s): s is { doc: (typeof qaDocuments)[number]; citation: (typeof answer.citations)[number] } =>
        !!s.doc && !!s.citation,
    )
  return (
    <div className="animate-in fade-in flex gap-3 leading-[1.7] duration-500">
      <AssistantAvatar />
      <div className="min-w-0 flex-1 space-y-4 break-words">
        {(answer.steps.length > 0 || sources.length > 0) && (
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
                <ol aria-label="Steps" className="grid gap-2">
                  {answer.steps.map((step) => (
                    <li
                      key={`${step.tool}-${step.detail}`}
                      className="flex items-center gap-3 text-xs leading-tight text-muted-foreground"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface">
                        <Icon icon={step.tool === 'Thinking' ? Lightbulb : BookOpen} size="md" />
                      </span>
                      <span className="min-w-0">
                        Using <code className="font-mono font-semibold">{step.tool}</code>
                        <span className="block truncate italic">“{step.detail}”</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <ul aria-label="Sources used" className="flex flex-wrap gap-2">
                  {sources.map(({ doc, citation }) => (
                    <li key={doc.id}>
                      <button
                        type="button"
                        onClick={() => onViewSource(doc.id, citation.chunkId)}
                        className="rounded-xl border border-border bg-background px-3 py-2 text-left shadow-card outline-none hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring/40"
                      >
                        <span className="block text-sm font-semibold">{doc.name}</span>
                        <span className="block text-xs text-muted-foreground">From Uploads</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        {answer.blocks.map((block) => (
          <p key={block.text}>
            {block.text}
            {block.cites.map((n) => {
              const citation = answer.citations.find((c) => c.n === n)
              const doc = qaDocuments.find((d) => d.id === citation?.docId)
              if (!citation || !doc) return null
              return (
                <CitationPopover
                  key={n}
                  n={n}
                  doc={doc}
                  chunkId={citation.chunkId}
                  onViewSource={() => onViewSource(doc.id, citation.chunkId)}
                />
              )
            })}
          </p>
        ))}
        <div className="flex flex-wrap items-center gap-2 pt-1">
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
      </div>
    </div>
  )
}
