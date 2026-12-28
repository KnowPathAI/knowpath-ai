import { useState } from 'react'
import { FilePlus2, FolderPlus } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { WikiTree } from '@/components/shared/wiki-tree'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Field } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createWikiDocument, createWikiFolder, useWikiFolders, type WikiDocument } from '@/mocks/wiki'

const schema = z.object({
  title: z.string().trim().min(1, 'Enter a name.').max(100, 'Use at most 100 characters.'),
  folderId: z.string(),
})
type Values = z.infer<typeof schema>

export function WikiWorkspaceTree({
  pages,
  activeId,
  folderId,
  onSelect,
  onFolder,
}: {
  pages: WikiDocument[]
  activeId?: string
  folderId?: string
  onSelect: (id: string) => void
  onFolder: (id: string) => void
}) {
  const folders = useWikiFolders()
  const [creating, setCreating] = useState<'page' | 'folder'>()
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    setError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { title: '', folderId: 'concept' } })
  const selectedFolder = useWatch({ control, name: 'folderId' })
  const open = (kind: 'page' | 'folder') => {
    const active = pages.find((page) => page.id === activeId)
    reset({ title: '', folderId: folderId ?? active?.folderId ?? active?.kind ?? 'concept' })
    setCreating(kind)
  }
  const create = handleSubmit((values) => {
    try {
      if (creating === 'folder') onFolder(createWikiFolder(values.title).id)
      else onSelect(createWikiDocument(values.title, values.folderId).id)
      setCreating(undefined)
    } catch (error) {
      setError('title', { message: error instanceof Error ? error.message : 'Could not create this item. Try again.' })
    }
  })
  return (
    <>
      <WikiTree
        pages={pages}
        folders={folders}
        activeId={activeId}
        onSelect={onSelect}
        actions={
          <div role="group" aria-label="Create wiki content" className="flex gap-1">
            <Tooltip label="New page">
              <Button variant="ghost" size="icon-sm" aria-label="New page" onClick={() => open('page')}>
                <FilePlus2 aria-hidden="true" />
              </Button>
            </Tooltip>
            <Tooltip label="New folder">
              <Button variant="ghost" size="icon-sm" aria-label="New folder" onClick={() => open('folder')}>
                <FolderPlus aria-hidden="true" />
              </Button>
            </Tooltip>
          </div>
        }
      />
      <Dialog
        open={!!creating}
        onOpenChange={(value) => {
          if (!value) setCreating(undefined)
        }}
      >
        <DialogContent
          title={creating === 'folder' ? 'New folder' : 'New page'}
          description="Created in this preview. Reloading restores the sample workspace."
        >
          <form onSubmit={create} className="grid gap-4">
            <Field label={creating === 'folder' ? 'Folder name' : 'Page title'} error={errors.title?.message}>
              <Input autoFocus {...register('title')} />
            </Field>
            {creating === 'page' && (
              <Field label="Folder">
                <Select value={selectedFolder} onValueChange={(value) => setValue('folderId', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {folders.map((folder) => (
                      <SelectItem key={folder.id} value={folder.id}>
                        {folder.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setCreating(undefined)}>
                Cancel
              </Button>
              <Button type="submit">{creating === 'folder' ? 'Create folder' : 'Create page'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
