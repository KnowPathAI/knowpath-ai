import { BookmarkPlus, ChevronRight, Flag, Search, FileText, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { CitationChip } from '@/components/shared/citation-chip'
import type { QaAnswer } from '@/mocks/qa-admin'

export function AssistantAvatar() {
  return (
    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-ink text-ink-foreground">
      <Icon icon={Sparkles} />
    </span>
  )
}

export function AnswerView({
  answer,
  activeCite,
  note,
  onCite,
  onSave,
  onReport,
}: {
  answer: QaAnswer
  activeCite?: number
  note?: string
  onCite: (n: number) => void
  onSave: () => void
  onReport: () => void
}) {
  return (
    <div className="animate-in fade-in flex gap-3 leading-[1.7] duration-500">
      <AssistantAvatar />
      <div className="min-w-0 flex-1 space-y-3 break-words">
        <details className="group rounded-xl border border-border bg-surface px-3 py-2 text-sm">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
            <Icon icon={ChevronRight} className="transition-transform group-open:rotate-90" />
            Steps ({answer.steps.length})
          </summary>
          <ol className="mt-2 grid gap-1.5 pl-6">
            {answer.steps.map((step) => (
              <li key={step.text} className="flex items-center gap-2 text-xs text-muted-foreground">
                <Icon icon={step.kind === 'search' ? Search : FileText} className="size-3.5" />
                {step.text}
              </li>
            ))}
          </ol>
        </details>
        {answer.blocks.map((block) => (
          <p key={block.text}>
            {block.text}
            {block.cites.map((n) => (
              <CitationChip key={n} n={n} active={n === activeCite} onClick={() => onCite(n)} />
            ))}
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
