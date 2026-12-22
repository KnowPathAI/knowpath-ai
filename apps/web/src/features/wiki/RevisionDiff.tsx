import { revisionDiff } from './revision-diff'
import { cn } from 'cn'

export function RevisionDiff({ before, after }: { before: string; after: string }) {
  const lines = revisionDiff(before, after)
  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-2">
      {(['before', 'after'] as const).map((side) => (
        <section key={side} className="min-w-0 overflow-hidden rounded-xl border border-border">
          <h3 className="border-b border-border bg-surface px-4 py-3 text-sm font-semibold">
            {side === 'before' ? 'Selected revision' : 'Current page'}
          </h3>
          <div className="overflow-x-auto p-3">
            <pre className="min-w-full w-max text-xs leading-6">
              {lines.map((line, index) => (
                <div
                  key={index}
                  className={cn(
                    'min-h-6 rounded-sm px-2',
                    line.kind === 'removed' && side === 'before' && 'bg-danger-soft text-danger',
                    line.kind === 'added' && side === 'after' && 'bg-success-soft text-success',
                  )}
                >
                  <span
                    className="mr-3 select-none"
                    aria-label={line.kind === 'same' ? 'Unchanged' : line[side] !== undefined ? line.kind : 'Blank'}
                  >
                    {line.kind === 'same' ? ' ' : line[side] !== undefined ? (side === 'before' ? '−' : '+') : ' '}
                  </span>
                  {line[side] ?? ' '}
                </div>
              ))}
            </pre>
          </div>
        </section>
      ))}
    </div>
  )
}
