import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { FilePreview } from '@/components/shared/file-preview'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { folders as initialFolders, root, samples, type Entry } from '@/mocks/sources'
import { LibraryContext } from './library'

const media: Record<string, { kind: 'image' | 'pdf' | 'video' | 'audio'; mime: string }> = {
  PDF: { kind: 'pdf', mime: 'application/pdf' },
  MP4: { kind: 'video', mime: 'video/mp4' },
  MP3: { kind: 'audio', mime: 'audio/mpeg' },
  PNG: { kind: 'image', mime: 'image/png' },
  JPG: { kind: 'image', mime: 'image/jpeg' },
  JPEG: { kind: 'image', mime: 'image/jpeg' },
}

function openPreview(item: Entry) {
  const format = item.file && media[item.type]
  const src = format && item.file ? URL.createObjectURL(new Blob([item.file], { type: format.mime })) : undefined
  return { ...item, src, kind: format?.kind ?? ('text' as const) }
}

function Processing({ item, update }: { item: Entry; update: (item: Entry) => void }) {
  useEffect(() => {
    let cancelled = false
    const timer = window.setTimeout(
      async () => {
        if (item.status === 'PENDING') {
          update({ ...item, status: 'PARSING' })
          return
        }
        if (item.failOnce) {
          update({ ...item, failOnce: false, status: 'FAILED' })
          return
        }
        try {
          const text =
            item.file && ['TXT', 'MD'].includes(item.type) ? await item.file.slice(0, 64000).text() : item.text
          if (!cancelled) update({ ...item, text, status: 'INDEXED' })
        } catch {
          if (!cancelled) update({ ...item, status: 'FAILED' })
        }
      },
      item.status === 'PENDING' ? 850 : 1550,
    )
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [item, update])
  return null
}

export function SourceLayout({ children }: { children: ReactNode }) {
  const [folder, setFolder] = useState(root)
  const [folders, setFolders] = useState(initialFolders)
  const [items, setItems] = useState(samples)
  const [preview, setPreview] = useState<ReturnType<typeof openPreview>>()
  useEffect(
    () => () => {
      if (preview?.src) URL.revokeObjectURL(preview.src)
    },
    [preview],
  )
  const [remove, setRemove] = useState<Entry>()
  const update = useCallback(
    (item: Entry) => setItems((previous) => previous.map((row) => (row.id === item.id ? item : row))),
    [],
  )
  function add(files: File[], folder: string, tag: string, failOnce = false) {
    const added = files.map((file): Entry => ({
      id: crypto.randomUUID(),
      name: file.name,
      folder,
      tag,
      type: file.name.split('.').pop()!.toUpperCase(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      text: '',
      file,
      status: 'PENDING',
      uploaded: true,
      failOnce,
    }))
    setItems((previous) => [...added, ...previous])
  }
  return (
    <LibraryContext.Provider
      value={{
        items,
        folder,
        folders,
        setFolder,
        createFolder: (path) => setFolders((previous) => [...previous, path]),
        add,
        preview: (item) => setPreview(openPreview(item)),
        remove: setRemove,
        retry: (item) => update({ ...item, status: 'PENDING' }),
      }}
    >
      {items
        .filter((item) => item.status === 'PENDING' || item.status === 'PARSING')
        .map((item) => (
          <Processing key={item.id} item={item} update={update} />
        ))}
      {children}
      <Dialog
        open={!!preview}
        onOpenChange={(open) => {
          if (!open) setPreview(undefined)
        }}
      >
        {preview && (
          <DialogContent
            title={preview.type === 'Wiki' ? 'Wiki preview' : 'Source preview'}
            description={[preview.folder, preview.tag, preview.date].join(' · ')}
            className="max-w-3xl wrap-anywhere [&_h3]:break-all"
          >
            <FilePreview
              key={preview.id}
              name={preview.name}
              kind={preview.kind}
              text={preview.text}
              src={preview.src}
            />
          </DialogContent>
        )}
      </Dialog>
      <ConfirmDialog
        open={!!remove}
        onOpenChange={(open) => {
          if (!open) setRemove(undefined)
        }}
        title="Delete source?"
        description="Remove this source from the library and search results?"
        destructive
        confirmLabel="Delete"
        onConfirm={() => {
          setItems((prev) => prev.filter((item) => item.id !== remove?.id))
          toast.success('Source removed')
        }}
      >
        <p className="text-sm font-medium wrap-anywhere">
          <bdi>{remove?.name}</bdi>
        </p>
      </ConfirmDialog>
    </LibraryContext.Provider>
  )
}
