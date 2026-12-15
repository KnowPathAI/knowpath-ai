import { useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Upload, FileText, MoreHorizontal, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu'
import {
  PageHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
  SourcePreviewPanel,
  SplitPane,
  ConfirmDialog,
  EditDialog,
  InlineAlert,
  DataTable,
} from '@/components/shared/common'
import { Choice } from '@/components/shared/preferences'
import { useT } from '@/i18n'
import { simulateUpload } from '@/mocks/upload'
import { useDemo, assertWrite } from '@/stores/demo'
import { useWorkspace, useWorkspaceMutation, type Source, type WorkspaceData } from '@/mocks/service'
export function Component() {
  const t = useT(),
    { wid = 'ml' } = useParams(),
    locale = useDemo((s) => s.locale),
    permission = useDemo((s) => s.permission)
  const { data, isPending, isError, refetch } = useWorkspace(wid),
    mutation = useWorkspaceMutation(wid),
    client = useQueryClient()
  const [params, setParams] = useSearchParams()
  const [upload, setUpload] = useState(false),
    [file, setFile] = useState<File | null>(null),
    [fail, setFail] = useState(false),
    [fileError, setFileError] = useState(false),
    [filter, setFilter] = useState('all'),
    [tag, setTag] = useState('all'),
    [query, setQuery] = useState(''),
    [rename, setRename] = useState<Source | null>(null),
    [remove, setRemove] = useState<Source | null>(null),
    [planned, setPlanned] = useState<'import' | 'organize' | null>(null)
  const update = (fn: (data: WorkspaceData) => WorkspaceData) =>
    mutation.mutate(fn, { onError: () => toast.error(t('forbidden')) })
  const simulate = (id: string, fail: boolean) => simulateUpload(client, wid, id, fail)
  const submit = () => {
    if (!file || file.size > 50 * 1024 * 1024 || !/\.(pdf|docx|pptx|md)$/i.test(file.name)) {
      setFileError(true)
      return
    }
    const id = crypto.randomUUID()
    const source: Source = {
      id,
      wid,
      name: file.name,
      title: { en: file.name, vi: file.name },
      status: 'PENDING',
      tag: 'foundations',
      folder: 'foundations',
      size: file.size,
      passage: {
        id: `${id}-passage`,
        page: 1,
        text: {
          en: 'This is a simulated source. Your file contents have not been read or processed.',
          vi: 'Đây là nguồn mô phỏng. Nội dung file của bạn chưa được đọc hoặc xử lý.',
        },
      },
    }
    mutation.mutate((d) => ({ ...d, sources: [...d.sources, source] }), {
      onSuccess: () => {
        setUpload(false)
        setFile(null)
        setFileError(false)
        simulate(id, fail)
        toast.success(t('created'))
      },
      onError: () => toast.error(t('forbidden')),
    })
  }
  const selected = data?.sources.find((s) => s.id === params.get('source'))
  const rows =
    data?.sources.filter(
      (s) =>
        (filter === 'all' || s.status === filter) &&
        (tag === 'all' || s.tag === tag) &&
        s.name.toLowerCase().includes(query.toLowerCase()),
    ) ?? []
  return (
    <div className="page">
      <PageHeader
        title={t('sources')}
        description={t('sourcesBody')}
        actions={
          <>
            <Button variant="outline" onClick={() => setPlanned('import')}>
              {t('import')}
            </Button>
            <Button disabled={permission === 'Viewer'} onClick={() => setUpload(true)}>
              <Upload size={16} />
              {t('upload')}
            </Button>
          </>
        }
      />
      <div className="row">
        <Input
          className="max-w-md bg-card"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('search')}
          aria-label={t('search')}
        />
        <Choice
          label={t('status')}
          value={filter}
          onChange={setFilter}
          options={['all', 'INDEXED', 'PENDING', 'PARSING', 'FAILED'].map((value) => ({
            value,
            label: t(value as 'all'),
          }))}
        />
        <Choice
          label={t('tags')}
          value={tag}
          onChange={setTag}
          options={['all', 'foundations', 'practice'].map((value) => ({
            value,
            label: t(value as 'all'),
          }))}
        />
        <Button variant="outline" onClick={() => setPlanned('organize')}>
          {t('organize')}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setQuery('')
            setFilter('all')
            setTag('all')
          }}
        >
          {t('reset')}
        </Button>
      </div>
      {isPending ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState retry={() => void refetch()} />
      ) : (
        <SplitPane panel={selected && <SourcePreviewPanel source={selected} onClose={() => setParams({})} />}>
          {rows.length === 0 ? (
            <EmptyState />
          ) : (
            <DataTable
              rows={rows}
              rowKey={(s) => s.id}
              columns={[
                {
                  title: t('name'),
                  render: (s) => (
                    <button className="row !flex-nowrap text-left" onClick={() => setParams({ source: s.id })}>
                      <span className="rounded-lg bg-accent p-3 text-primary">
                        <FileText size={18} />
                      </span>
                      <span className="min-w-36">
                        <span className="block max-w-64 truncate font-medium">{s.name}</span>
                        <span className="muted text-xs">
                          {Intl.NumberFormat(locale, {
                            style: 'unit',
                            unit: 'megabyte',
                            maximumFractionDigits: 1,
                          }).format(s.size / 1024 / 1024)}
                        </span>
                      </span>
                    </button>
                  ),
                },
                { title: t('status'), render: (s) => <StatusBadge status={s.status} /> },
                { title: t('tags'), render: (s) => t(s.tag as 'foundations') },
                { title: t('folder'), render: (s) => t(s.folder as 'foundations') },
                {
                  title: t('edit'),
                  render: (s) => (
                    <div className="row">
                      {s.status === 'FAILED' && (
                        <Button
                          variant="outline"
                          disabled={permission === 'Viewer'}
                          onClick={() => {
                            try {
                              assertWrite()
                              update((d) => ({
                                ...d,
                                sources: d.sources.map((x) => (x.id === s.id ? { ...x, status: 'PENDING' } : x)),
                              }))
                              simulate(s.id, false)
                            } catch {
                              toast.error(t('forbidden'))
                            }
                          }}
                        >
                          {t('retry')}
                        </Button>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={t('edit')}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onSelect={() => setParams({ source: s.id })}>
                            {t('preview')}
                          </DropdownMenuItem>
                          <DropdownMenuItem disabled={permission === 'Viewer'} onSelect={() => setRename(s)}>
                            {t('rename')}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={permission === 'Viewer'}
                            onSelect={() => setRemove(s)}
                            className="text-destructive"
                          >
                            {t('delete')}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ),
                },
              ]}
            />
          )}
        </SplitPane>
      )}
      <div className="row justify-end">
        <Button asChild variant="outline">
          <Link to={`/app/w/${wid}/chat`}>
            {t('chat')}
            <ArrowRight size={16} />
          </Link>
        </Button>
      </div>
      <Dialog open={upload} onOpenChange={setUpload}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('uploadTitle')}</DialogTitle>
            <DialogDescription>{t('uploadBody')}</DialogDescription>
          </DialogHeader>
          <div className="field rounded-xl border border-dashed bg-background p-6">
            <label htmlFor="source-file" className="row">
              <Upload size={20} />
              {t('file')}
            </label>
            <Input
              id="source-file"
              type="file"
              accept=".pdf,.docx,.pptx,.md"
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null)
                setFileError(false)
              }}
              aria-describedby={fileError ? 'source-file-help source-file-error' : 'source-file-help'}
              aria-invalid={fileError}
            />
            <p id="source-file-help" className="muted text-xs">
              {t('fileHint')}
            </p>
            {fileError && (
              <p id="source-file-error" role="alert" className="text-destructive">
                {t('fileError')}
              </p>
            )}
          </div>
          <label className="row">
            <Checkbox checked={fail} onCheckedChange={(v) => setFail(v === true)} />
            {t('simulateFail')}
          </label>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUpload(false)}>
              {t('cancel')}
            </Button>
            <Button disabled={mutation.isPending || permission === 'Viewer'} onClick={submit}>
              {t('upload')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!remove}
        onOpenChange={(v) => {
          if (!v) setRemove(null)
        }}
        onConfirm={() => {
          if (remove) update((d) => ({ ...d, sources: d.sources.filter((s) => s.id !== remove.id) }))
          setRemove(null)
        }}
      />
      {rename && (
        <EditDialog
          key={rename.id}
          open
          onOpenChange={(v) => {
            if (!v) setRename(null)
          }}
          title={t('rename')}
          value={rename.name}
          onSave={(name) =>
            update((d) => ({
              ...d,
              sources: d.sources.map((s) => (s.id === rename.id ? { ...s, name, title: { en: name, vi: name } } : s)),
            }))
          }
        />
      )}
      <Dialog
        open={!!planned}
        onOpenChange={(v) => {
          if (!v) setPlanned(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t(planned ?? 'import')}</DialogTitle>
            <DialogDescription>{t('scaffoldNote')}</DialogDescription>
          </DialogHeader>
          <InlineAlert>{t('unavailable')}</InlineAlert>
        </DialogContent>
      </Dialog>
    </div>
  )
}
