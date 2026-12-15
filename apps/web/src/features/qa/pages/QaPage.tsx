import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { questionFormSchema, type QuestionFormValues } from '@/lib/form-schemas'
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowUp, ArrowRight, Network, Bookmark, Flag, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  PageHeader,
  LoadingState,
  ErrorState,
  CitationChip,
  SplitPane,
  SourcePreviewPanel,
  InlineAlert,
  ErrorPage,
} from '@/components/shared/common'
import { Choice } from '@/components/shared/preferences'
import { useT } from '@/i18n'
import { useDemo } from '@/stores/demo'
import { useWorkspace, useWorkspaceMutation, type Source, type Message } from '@/mocks/service'
export function Component() {
  const t = useT(),
    { wid = 'ml', cid } = useParams(),
    locale = useDemo((s) => s.locale),
    permission = useDemo((s) => s.permission)
  const { data, isPending, isError, refetch } = useWorkspace(wid),
    mutation = useWorkspaceMutation(wid),
    client = useQueryClient()
  const { register, control, setValue, handleSubmit } = useForm<QuestionFormValues>({
    resolver: zodResolver(questionFormSchema(t('validation'))),
    defaultValues: { question: '' },
  })
  const question = useWatch({ control, name: 'question' }) ?? ''
  const setQuestion = (value: string) => setValue('question', value)
  const [scope, setScope] = useState('all'),
    [selectedIds, setSelectedIds] = useState<string[]>([]),
    [preview, setPreview] = useState<Source | null>(null),
    [report, setReport] = useState<Message | null>(null),
    [reason, setReason] = useState(''),
    [reportError, setReportError] = useState(false)
  const sources = data?.sources ?? []
  const scoped = sources.filter(
    (s) =>
      s.status === 'INDEXED' &&
      (scope === 'all' ||
        ((scope === 'foundations' || scope === 'applications') && s.folder === scope) ||
        (scope === 'selected' && selectedIds.includes(s.id)) ||
        scope === s.id),
  )
  if (cid && cid !== 'demo') return <ErrorPage />
  function ask() {
    if (!question.trim() || !scoped.length) return
    const q = question.trim(),
      chosen = scoped.slice(0, 2)
    mutation.mutate(
      (d) => ({
        ...d,
        messages: [
          ...d.messages,
          {
            id: crypto.randomUUID(),
            question: q,
            answer: {
              en: chosen.map((s) => s.passage.text.en).join('\n\n'),
              vi: chosen.map((s) => s.passage.text.vi).join('\n\n'),
            },
            sourceIds: chosen.map((s) => s.id),
          },
        ],
      }),
      { onSuccess: () => setQuestion(''), onError: () => toast.error(t('forbidden')) },
    )
  }
  return (
    <div className="page">
      <PageHeader
        title={t('chat')}
        description={t('chatBody')}
        actions={
          <Button asChild variant="outline">
            <Link to={`/app/w/${wid}/wiki`}>
              {t('wiki')}
              <ArrowRight size={15} />
            </Link>
          </Button>
        }
      />
      <InlineAlert>{t('canned')}</InlineAlert>
      {isPending ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState retry={() => void refetch()} />
      ) : (
        <SplitPane panel={preview && <SourcePreviewPanel source={preview} onClose={() => setPreview(null)} />}>
          <div className="stack">
            <div className="row">
              <span className="muted text-sm">{t('scope')}</span>
              <Choice
                label={t('scope')}
                value={scope}
                onChange={setScope}
                options={[
                  { value: 'all', label: t('wholeWorkspace') },
                  { value: 'foundations', label: t('foundations') },
                  { value: 'applications', label: t('applications') },
                  { value: 'selected', label: t('sources') },
                  ...sources.map((s) => ({ value: s.id, label: s.name })),
                ]}
              />
              {scope === 'selected' && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline">
                      {t('sources')} ({selectedIds.length})
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="stack">
                    {sources.map((s) => (
                      <label key={s.id} className="row">
                        <Checkbox
                          checked={selectedIds.includes(s.id)}
                          onCheckedChange={(v) =>
                            setSelectedIds((old) => (v ? [...old, s.id] : old.filter((id) => id !== s.id)))
                          }
                        />
                        {s.name}
                      </label>
                    ))}
                  </PopoverContent>
                </Popover>
              )}
            </div>
            {!data?.messages.length && (
              <div className="panel flex min-h-64 flex-col items-center justify-center gap-5 text-center">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary">
                  <Sparkles size={26} />
                </span>
                <h2>{t('suggested')}</h2>
                <Button
                  variant="outline"
                  className="!h-auto !whitespace-normal p-4"
                  disabled={!scoped.length}
                  onClick={() => setQuestion(`${t('explain')}: ${scoped[0]?.title[locale] ?? ''}`)}
                >
                  {scoped[0]?.title[locale] ?? t('noScope')}
                  <ArrowRight size={15} />
                </Button>
              </div>
            )}
            <div className="stack" aria-live="polite">
              {data?.messages.map((m) => (
                <article key={m.id} className="stack">
                  <div className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-muted px-5 py-3">
                    {m.question}
                  </div>
                  <div className="panel stack">
                    <div className="row font-medium">
                      <Network size={19} className="text-primary" />
                      KnowPath AI<span className="muted text-xs font-normal">{t('sample')}</span>
                    </div>
                    <p className="whitespace-pre-wrap leading-7">{m.answer[locale]}</p>
                    <div className="row">
                      {m.sourceIds
                        .map((id) => sources.find((s) => s.id === id))
                        .filter((s): s is Source => !!s)
                        .map((s) => (
                          <CitationChip key={s.id} source={s} onClick={() => setPreview(s)} />
                        ))}
                    </div>
                    <Accordion type="single" collapsible>
                      <AccordionItem value="trace">
                        <AccordionTrigger>{t('agent')}</AccordionTrigger>
                        <AccordionContent>{t('trace')}</AccordionContent>
                      </AccordionItem>
                    </Accordion>
                    <div className="row">
                      <Button
                        variant="ghost"
                        disabled={permission === 'Viewer' || mutation.isPending}
                        onClick={() =>
                          mutation.mutate(
                            (d) => ({
                              ...d,
                              wiki: [
                                ...d.wiki,
                                {
                                  id: crypto.randomUUID(),
                                  wid,
                                  title: { en: m.question, vi: m.question },
                                  content: m.answer,
                                  sourceId: m.sourceIds[0],
                                  related: [],
                                },
                              ],
                            }),
                            {
                              onSuccess: () => toast.success(t('created')),
                              onError: () => toast.error(t('forbidden')),
                            },
                          )
                        }
                      >
                        <Bookmark size={15} />
                        {t('saveWiki')}
                      </Button>
                      <Button
                        variant="ghost"
                        disabled={permission === 'Viewer'}
                        onClick={() => {
                          setReport(m)
                          setReportError(false)
                        }}
                      >
                        <Flag size={15} />
                        {t('report')}
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {mutation.isPending && (
              <p role="status" className="muted">
                {t('thinking')}
              </p>
            )}
            {!scoped.length && <InlineAlert>{t('noScope')}</InlineAlert>}
            <form className="panel !p-4" onSubmit={handleSubmit(ask)}>
              <label htmlFor="chat-question" className="sr-only">
                {t('question')}
              </label>
              <Textarea
                id="chat-question"
                className="min-h-24 resize-y border-0 shadow-none"
                placeholder={t('askPlaceholder')}
                {...register('question')}
                disabled={permission === 'Viewer'}
              />
              <div className="row mt-3 justify-between">
                <p className="muted text-xs">{t(permission === 'Viewer' ? 'readonly' : 'canned')}</p>
                <Button
                  type="submit"
                  aria-label={t('send')}
                  disabled={!question.trim() || !scoped.length || mutation.isPending || permission === 'Viewer'}
                >
                  <ArrowUp size={18} />
                  {t('send')}
                </Button>
              </div>
            </form>
          </div>
        </SplitPane>
      )}
      <Dialog
        open={!!report}
        onOpenChange={(v) => {
          if (!v) setReport(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('report')}</DialogTitle>
            <DialogDescription>{t('session')}</DialogDescription>
          </DialogHeader>
          <label className="field">
            {t('reportReason')}
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} aria-invalid={reportError} />
            {reportError && <span className="text-destructive">{t('validation')}</span>}
          </label>
          <DialogFooter>
            <Button
              disabled={permission === 'Viewer'}
              onClick={() => {
                if (!report) return
                if (reason.trim().length < 2) {
                  setReportError(true)
                  return
                }
                const key = ['reports', wid]
                const existing = client.getQueryData<{ messageId: string; reason: string }[]>(key) ?? []
                if (existing.some((r) => r.messageId === report.id)) {
                  toast.info(t('duplicateReport'))
                  return
                }
                client.setQueryData(key, [...existing, { messageId: report.id, reason: reason.trim() }])
                setReport(null)
                setReason('')
                toast.success(t('reportSaved'))
              }}
            >
              {t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
