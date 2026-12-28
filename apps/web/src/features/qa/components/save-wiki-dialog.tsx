import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { wikiFolders } from '@/mocks/qa-admin'

export function SaveWikiDialog({
  open,
  defaultTitle,
  onOpenChange,
  onSave,
}: {
  open: boolean
  defaultTitle: string
  onOpenChange: (open: boolean) => void
  onSave: (title: string, folder: string) => void
}) {
  const [title, setTitle] = useState(defaultTitle)
  const [folder, setFolder] = useState(wikiFolders[0])
  const [error, setError] = useState<string>()
  const submit = () => {
    if (!title.trim()) return setError('Enter a page title')
    onSave(title.trim(), folder)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Save answer as a wiki page" description="The answer and its citations become a new page.">
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <Field label="Page title" error={error}>
            <Input
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                setError(undefined)
              }}
            />
          </Field>
          <Field label="Folder">
            <Select value={folder} onValueChange={setFolder}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {wikiFolders.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save page</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
