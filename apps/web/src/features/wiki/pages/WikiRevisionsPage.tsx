import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert } from '@/components/ui/alert'
import { PageHeader } from '@/components/shared/page-header'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { saveWikiDocument, useWikiDocuments, wikiHref } from '@/mocks/wiki'
import { RevisionDiff } from '../RevisionDiff'
import { WikiState } from '../WikiState'

export function WikiRevisionsPage() {
  const pages = useWikiDocuments()
  const [params] = useSearchParams()
  const page = pages.find((item) => item.id === (params.get('page') ?? 'overfitting'))
  const [selected, setSelected] = useState<string>()
  const [confirm, setConfirm] = useState(false)
  const revision = page?.revisions.find((item) => item.id === selected) ?? page?.revisions[1] ?? page?.revisions[0]
  const current = page?.revisions[0]
  return (
    <div className="grid h-full min-w-0 content-start gap-8 overflow-auto p-4 sm:p-8">
      <PageHeader
        title="Revision history"
        description={page ? `${page.title} · every restore creates a new revision` : 'Page not found'}
        actions={
          <Button variant="outline" asChild>
            <Link to={wikiHref('/wiki', page?.id ?? 'overfitting')}>Read page</Link>
          </Button>
        }
      />
      <WikiState emptyTitle="No revisions yet" emptyDescription="Save a wiki page to record its first revision.">
        {page && revision && current ? (
          <>
            <div className="grid gap-6 xl:grid-cols-3">
              <section aria-label="Revisions" className="grid content-start gap-2">
                {page.revisions.map((item, index) => (
                  <button
                    type="button"
                    key={item.id}
                    aria-pressed={revision.id === item.id}
                    onClick={() => setSelected(item.id)}
                    className={cn(
                      'grid gap-2 rounded-xl border border-border p-4 text-left hover:bg-rail',
                      revision.id === item.id && 'border-primary bg-primary-soft',
                    )}
                  >
                    <span className="flex flex-wrap gap-2">
                      <Badge tone={item.origin === 'AI' ? 'info' : 'neutral'}>{item.origin}</Badge>
                      {index === 0 && <Badge tone="success">Current</Badge>}
                    </span>
                    <span className="text-sm font-medium">{item.summary}</span>
                    <span className="text-xs text-muted-foreground">
                      {item.author} · {new Date(item.date).toLocaleString('en-GB')}
                    </span>
                  </button>
                ))}
              </section>
              <section className="grid min-w-0 content-start gap-4 xl:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold">Compare with current</h2>
                  <Button
                    disabled={revision.id === current.id || revision.content === page.content}
                    onClick={() => setConfirm(true)}
                  >
                    Restore selected revision
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Removed lines use −; added lines use +. Unchanged beginning and ending lines stay aligned.
                </p>
                <RevisionDiff before={revision.content} after={page.content} />
              </section>
            </div>
            <ConfirmDialog
              open={confirm}
              onOpenChange={setConfirm}
              title="Restore this revision?"
              description="The selected text will become the current page. All existing revisions will remain in history."
              confirmLabel="Restore revision"
              onConfirm={() => {
                const restored = saveWikiDocument(page.id, revision.content, `Restore: ${revision.summary}`)
                setSelected(restored.id)
                toast.success('Revision restored. Previous history is preserved.')
              }}
            />
          </>
        ) : (
          <Alert tone="danger" title="Page not found">
            Return to Wiki to choose another page.
          </Alert>
        )}
      </WikiState>
    </div>
  )
}
