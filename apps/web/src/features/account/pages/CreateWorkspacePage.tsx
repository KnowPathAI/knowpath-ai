import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { FolderPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/shared/form-field'
import { PageHeader } from '@/components/shared/page-header'

const schema = z.object({
  name: z.string().trim().min(1, 'Enter a workspace name.').max(60, 'Use 60 characters or fewer.'),
  description: z.string().max(160, 'Use 160 characters or fewer.'),
})
type Values = z.infer<typeof schema>

export function CreateWorkspacePage() {
  const navigate = useNavigate()
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', description: '' } })

  // Mock rule: the name "Personal" already exists.
  const submit = async (values: Values) => {
    await new Promise((resolve) => setTimeout(resolve, 800))
    if (values.name.trim().toLowerCase() === 'personal') {
      form.setError('name', { message: 'You already have a workspace with this name.' })
      return
    }
    toast.success(`Workspace "${values.name.trim()}" created`)
    navigate('/studio')
  }

  return (
    <div className="mx-auto grid max-w-[720px] grid-cols-1 gap-8 p-4 sm:p-8">
      <PageHeader
        title="Create a workspace"
        description="A workspace keeps its own sources, wiki and generated content, separate from your other work."
      />
      <form
        onSubmit={form.handleSubmit(submit)}
        noValidate
        className="grid gap-5 rounded-2xl border border-border bg-gradient-to-br from-primary-soft/40 via-background to-background p-6"
      >
        <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Icon icon={FolderPlus} size="lg" />
        </span>
        <FormField
          control={form.control}
          name="name"
          label="Name"
          hint="For example, a course or a project."
          render={(field) => <Input autoFocus placeholder="Machine Learning 101" {...field} />}
        />
        <FormField
          control={form.control}
          name="description"
          label="Description (optional)"
          render={(field) => <Input placeholder="What is this workspace for?" {...field} />}
        />
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate('/workspace')}>
            Cancel
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Creating…' : 'Create workspace'}
          </Button>
        </div>
      </form>
    </div>
  )
}
