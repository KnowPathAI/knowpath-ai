import { useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/shared/form-field'

const schema = z.object({
  name: z.string().trim().min(1, 'Enter a workspace name.').max(60, 'Use 60 characters or fewer.'),
  description: z.string().max(160, 'Use 160 characters or fewer.'),
})
type Values = z.infer<typeof schema>

export function CreateWorkspacePage() {
  const navigate = useNavigate()
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', description: '' } })

  const name = useWatch({ control: form.control, name: 'name' })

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

  const placeholder = 'font-normal placeholder:text-muted-foreground/60'

  return (
    <div className="mx-auto w-full max-w-[480px] p-4 sm:p-8">
      <header className="mb-5">
        <h1 className="text-2xl leading-tight font-bold tracking-tight">Create a workspace</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A workspace keeps its own sources, wiki and generated content, separate from your other work.
        </p>
      </header>
      <form
        onSubmit={form.handleSubmit(submit)}
        noValidate
        className="grid gap-5 rounded-2xl border border-border bg-background p-6"
      >
        <FormField
          control={form.control}
          name="name"
          label="Name"
          hint="For example, a course or a project."
          render={(field) => <Input autoFocus placeholder="Machine Learning 101" className={placeholder} {...field} />}
        />
        <FormField
          control={form.control}
          name="description"
          label="Description (optional)"
          render={(field) => <Input placeholder="What is this workspace for?" className={placeholder} {...field} />}
        />
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button type="button" variant="link" onClick={() => navigate('/workspace')}>
            Cancel
          </Button>
          <Button type="submit" disabled={!name.trim() || form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Creating…' : 'Create workspace'}
          </Button>
        </div>
      </form>
    </div>
  )
}
