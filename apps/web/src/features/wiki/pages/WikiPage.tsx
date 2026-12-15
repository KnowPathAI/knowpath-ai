import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BookOpen, ArrowUpRight, Plus, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  PageHeader,
  EmptyState,
  LoadingState,
  ErrorState,
  ErrorPage,
  EditDialog,
  ConfirmDialog,
  CitationChip,
  SourcePreviewPanel,
  SplitPane,
  InlineAlert,
} from '@/components/shared/common'
import { useT } from '@/i18n'
import { useDemo } from '@/stores/demo'
import { useWorkspace, useWorkspaceMutation, type Source, type WikiPage } from '@/mocks/service'
export function Component() {
  const t = useT(),
    { wid = 'ml', pid } = useParams(),
    locale = useDemo((s) => s.locale),
    permission = useDemo((s) => s.permission),
    navigate = useNavigate()
  const { data, isPending, isError, refetch } = useWorkspace(wid),
    mutation = useWorkspaceMutation(wid)
  const [editing, setEditing] = useState<WikiPage | 'new' | null>(null),
    [draft, setDraft] = useState(''),
    [remove, setRemove] = useState<WikiPage | null>(null),
    [preview, setPreview] = useState<Source | null>(null)
  const page = data?.wiki.find((p) => p.id === pid),
    source = data?.sources.find((s) => s.id === page?.sourceId)
  if (isPending) return <LoadingState />
  if (isError)
    return (
      <div className="page">
        <ErrorState retry={() => void refetch()} />
      </div>
    )
  if (pid && !page) return <ErrorPage />
  return (
    <div className="page">
      <PageHeader
        title={page?.title[locale] ?? t('wiki')}
        description={t('wikiBody')}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={`/app/w/${wid}/graph`}>{t('graph')}</Link>
            </Button>
            {page ? (
              <>
                <Button
                  variant="outline"
                  disabled={permission === 'Viewer'}
                  onClick={() => {
                    setEditing(page)
                    setDraft(page.content[locale])
                  }}
                >
                  <Pencil size={15} />
                  {t('edit')}
                </Button>
                <Button
                  variant="ghost"
                  disabled={permission === 'Viewer'}
                  aria-label={t('delete')}
                  onClick={() => setRemove(page)}
                >
                  <Trash2 size={16} />
                </Button>
              </>
            ) : (
              <Button
                disabled={permission === 'Viewer'}
                onClick={() => {
                  setEditing('new')
                  setDraft('')
                }}
              >
                <Plus size={16} />
                {t('newPage')}
              </Button>
            )}
          </>
        }
      />
      {page ? (
        <SplitPane panel={preview && <SourcePreviewPanel source={preview} onClose={() => setPreview(null)} />}>
          <div className="panel stack">
            <Tabs defaultValue="read">
              <TabsList>
                <TabsTrigger value="read">{t('read')}</TabsTrigger>
                <TabsTrigger value="revisions">{t('revisions')}</TabsTrigger>
                <TabsTrigger value="lint">{t('lint')}</TabsTrigger>
              </TabsList>
              <TabsContent value="read" className="stack pt-6">
                <h2>{page.title[locale]}</h2>
                <p className="whitespace-pre-wrap text-base leading-8">{page.content[locale]}</p>
                {source && <CitationChip source={source} onClick={() => setPreview(source)} />}
                <div className="mt-4 border-t pt-6">
                  <h3 className="mb-3">{t('backlinks')}</h3>
                  {data.wiki
                    .filter((p) => page.related.includes(p.id))
                    .map((p) => (
                      <Link key={p.id} to={`/app/w/${wid}/wiki/${p.id}`} className="row py-2 text-primary">
                        <BookOpen size={16} />
                        {p.title[locale]}
                        <ArrowUpRight size={15} />
                      </Link>
                    ))}
                </div>
              </TabsContent>
              <TabsContent value="revisions" className="pt-6">
                <InlineAlert>{t('advanced')}</InlineAlert>
              </TabsContent>
              <TabsContent value="lint" className="pt-6">
                <InlineAlert>{t('advanced')}</InlineAlert>
              </TabsContent>
            </Tabs>
          </div>
        </SplitPane>
      ) : data.wiki.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.wiki.map((p) => (
            <Link key={p.id} to={`/app/w/${wid}/wiki/${p.id}`} className="panel hover-lift">
              <div className="row justify-between">
                <BookOpen className="text-primary" size={22} />
                <ArrowUpRight size={16} className="muted" />
              </div>
              <h2 className="mt-7 !text-xl">{p.title[locale]}</h2>
              <p className="muted mt-3 line-clamp-3">{p.content[locale]}</p>
              <p className="mt-6 text-xs text-primary">
                {t('sample')} · {t('wiki')}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState />
      )}
      {editing && (
        <EditDialog
          key={editing === 'new' ? 'new' : editing.id}
          open
          onOpenChange={(v) => {
            if (!v) setEditing(null)
          }}
          title={t(editing === 'new' ? 'newPage' : 'edit')}
          value={editing === 'new' ? '' : editing.title[locale]}
          onSave={(title) =>
            mutation.mutate(
              (d) => {
                if (editing === 'new') {
                  const p: WikiPage = {
                    id: crypto.randomUUID(),
                    wid,
                    title: { en: title, vi: title },
                    content: { en: draft, vi: draft },
                    sourceId: d.sources[0]?.id ?? '',
                    related: [],
                  }
                  return { ...d, wiki: [...d.wiki, p] }
                }
                return {
                  ...d,
                  wiki: d.wiki.map((p) =>
                    p.id === editing.id
                      ? { ...p, title: { en: title, vi: title }, content: { en: draft, vi: draft } }
                      : p,
                  ),
                }
              },
              {
                onSuccess: () => toast.success(t('saved')),
                onError: () => toast.error(t('forbidden')),
              },
            )
          }
        >
          <label className="field">
            {t('content')}
            <Textarea className="min-h-40" value={draft} onChange={(e) => setDraft(e.target.value)} />
          </label>
        </EditDialog>
      )}
      <ConfirmDialog
        open={!!remove}
        onOpenChange={(v) => {
          if (!v) setRemove(null)
        }}
        onConfirm={() => {
          if (remove)
            mutation.mutate((d) => ({ ...d, wiki: d.wiki.filter((p) => p.id !== remove.id) }), {
              onSuccess: () => {
                navigate(`/app/w/${wid}/wiki`)
                toast.success(t('deleted'))
              },
              onError: () => toast.error(t('forbidden')),
            })
          setRemove(null)
        }}
      />
    </div>
  )
}
