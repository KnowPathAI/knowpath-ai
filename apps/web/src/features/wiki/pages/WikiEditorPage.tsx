import { useState } from 'react'
import { useBeforeUnload, useBlocker, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { BookOpen, Pencil, History, Link2, Save } from 'lucide-react'
import { Tooltip } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { EditorHeader } from '@/components/shared/editor-header'
import { EditorColumns } from '@/components/shared/editor-columns'
import { UnsavedChangesDialog } from '@/components/shared/unsaved-changes-dialog'
import { saveWikiDocument, useWikiDocuments, wikiHref, type WikiDocument } from '@/mocks/wiki'
import { WikiContent } from '../WikiContent'
import { WikilinkEditor } from '../WikilinkEditor'
import { WikiLinksPanel } from '../WikiLinksPanel'
import { WikiState } from '../WikiState'

const schema = z.object({
  content: z
    .string()
    .refine((value) => value.trim().length > 0, 'Write some content before saving.')
    .max(30000, 'Keep this mock page under 30,000 characters.'),
})
type EditorValues = z.infer<typeof schema>

export function WikiEditorPage() {
  const pages = useWikiDocuments()
  const [params] = useSearchParams()
  const page = pages.find((item) => item.id === (params.get('page') ?? 'overfitting'))
  return (
    <WikiState emptyTitle="Nothing to edit" emptyDescription="Choose a wiki page before opening the editor.">
      {page ? (
        <Editor key={page.id} page={page} pages={pages} />
      ) : (
        <div className="p-6">
          <Alert tone="danger" title="Page not found">
            Return to Wiki and choose an existing page.
          </Alert>
        </div>
      )}
    </WikiState>
  )
}

function Editor({ page, pages }: { page: WikiDocument; pages: WikiDocument[] }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [linksOpen, setLinksOpen] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const {
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { isDirty, errors },
  } = useForm<EditorValues>({ resolver: zodResolver(schema), defaultValues: { content: page.content } })
  const content = useWatch({ control, name: 'content' })
  const blocker = useBlocker(isDirty)
  useBeforeUnload((event) => {
    if (isDirty) {
      event.preventDefault()
      event.returnValue = ''
    }
  })
  const save = handleSubmit((values) => {
    if (params.get('save') === 'error' && !saveError) {
      setSaveError(true)
      return
    }
    saveWikiDocument(page.id, values.content)
    reset(values)
    setSaveError(false)
    toast.success('Page saved. A new revision is available.')
  })
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden xl:flex-row">
      <form className="flex min-h-0 min-w-0 flex-1 flex-col" onSubmit={save}>
        <EditorHeader
          title={`Edit ${page.title}`}
          status={isDirty ? 'Unsaved changes' : 'All changes saved in this preview'}
          actions={
            <>
              <div role="group" aria-label="Page tools" className="flex items-center gap-1">
                <Tooltip label="Read page">
                  <Button
                    variant="ghost"
                    size="icon"
                    type="button"
                    aria-label="Read page"
                    onClick={() => navigate(wikiHref('/wiki', page.id))}
                  >
                    <BookOpen aria-hidden="true" />
                  </Button>
                </Tooltip>
                <Tooltip label="Editing mode">
                  <Button variant="soft" size="icon" type="button" aria-label="Editing mode" aria-pressed="true">
                    <Pencil aria-hidden="true" />
                  </Button>
                </Tooltip>
                <Tooltip label="History">
                  <Button
                    variant="ghost"
                    size="icon"
                    type="button"
                    aria-label="History"
                    onClick={() => navigate(wikiHref('/wiki/revisions', page.id))}
                  >
                    <History aria-hidden="true" />
                  </Button>
                </Tooltip>
                <Tooltip label="Links">
                  <Button
                    variant="ghost"
                    size="icon"
                    type="button"
                    aria-label="Links"
                    onClick={() => setLinksOpen(true)}
                  >
                    <Link2 aria-hidden="true" />
                  </Button>
                </Tooltip>
              </div>
              <Tooltip label="Save changes">
                <Button size="icon" type="submit" aria-label="Save changes" disabled={!isDirty}>
                  <Save aria-hidden="true" />
                </Button>
              </Tooltip>
            </>
          }
        />
        {saveError && (
          <div className="px-6 pt-4">
            <Alert tone="danger" title="Changes could not be saved">
              Your draft is still here. Select Save changes to retry.
            </Alert>
          </div>
        )}
        <EditorColumns
          left={
            <WikilinkEditor
              value={content}
              onChange={(value) => setValue('content', value, { shouldDirty: true, shouldValidate: true })}
              error={errors.content?.message}
              pages={pages}
            />
          }
          right={
            <section aria-label="Live preview" className="min-w-0">
              <h2 className="mb-4 text-sm font-semibold text-muted-foreground">Live preview</h2>
              <WikiContent content={content} pages={pages} />
            </section>
          }
        />
      </form>
      {linksOpen && <WikiLinksPanel page={{ ...page, content }} pages={pages} onClose={() => setLinksOpen(false)} />}
      <UnsavedChangesDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open && blocker.state === 'blocked') blocker.reset()
        }}
        onDiscard={() => {
          if (blocker.state === 'blocked') blocker.proceed()
        }}
      />
    </div>
  )
}
