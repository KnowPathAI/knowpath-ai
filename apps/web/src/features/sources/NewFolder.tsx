import { useState } from 'react'
import { FolderPlus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useLibrary } from './library'

export function NewFolder({ parent, onCreated }: { parent: string; onCreated: (path: string) => void }) {
  const { folders, createFolder } = useLibrary()
  const [open, setOpen] = useState(false)
  const schema = z.object({
    name: z
      .string()
      .trim()
      .min(1, 'Enter a folder name.')
      .max(80, 'Use at most 80 characters.')
      .regex(/^[^/]+$/, 'Remove the slash from the name.')
      .refine(
        (name) => !folders.some((path) => path.toLowerCase() === (parent + '/' + name).toLowerCase()),
        'This folder already exists.',
      ),
  })
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) })
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        reset()
        setOpen(next)
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <FolderPlus />
          New folder
        </Button>
      </DialogTrigger>
      <DialogContent
        title="New folder"
        description={'Create in ' + parent.split('/').join(' / ')}
        className="wrap-anywhere"
      >
        <form
          className="grid gap-5"
          onSubmit={handleSubmit(({ name }) => {
            const path = parent + '/' + name
            createFolder(path)
            setOpen(false)
            onCreated(path)
          })}
        >
          <Field label="Folder name" error={errors.name?.message}>
            <Input {...register('name')} />
          </Field>
          <Button type="submit" className="justify-self-end">
            Create folder
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
