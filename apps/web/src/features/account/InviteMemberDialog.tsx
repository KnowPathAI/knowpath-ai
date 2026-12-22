import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FormField } from '@/components/shared/form-field'

const schema = z.object({
  email: z.email('Enter a valid email address.'),
  role: z.enum(['editor', 'viewer']),
})
export type InviteValues = z.infer<typeof schema>

export function InviteMemberDialog({
  open,
  onOpenChange,
  existingEmails,
  onInvite,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  existingEmails: string[]
  onInvite: (values: InviteValues) => void
}) {
  const [sending, setSending] = useState(false)
  const form = useForm<InviteValues>({ resolver: zodResolver(schema), defaultValues: { email: '', role: 'editor' } })

  const submit = async (values: InviteValues) => {
    if (existingEmails.includes(values.email.toLowerCase())) {
      form.setError('email', { message: 'This person is already in the workspace.' })
      return
    }
    setSending(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setSending(false)
    onInvite({ ...values, email: values.email.toLowerCase() })
    form.reset()
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (sending) return
        if (!next) form.reset()
        onOpenChange(next)
      }}
    >
      <DialogContent
        closeDisabled={sending}
        title="Invite a member"
        description="They get an email with a link to join this workspace."
      >
        <form onSubmit={form.handleSubmit(submit)} className="grid gap-4" noValidate>
          <FormField
            control={form.control}
            name="email"
            label="Email"
            render={(field) => <Input type="email" autoComplete="off" placeholder="name@example.edu" {...field} />}
          />
          <Controller
            control={form.control}
            name="role"
            render={({ field }) => (
              <Field
                label="Role"
                hint={
                  field.value === 'editor'
                    ? 'Editors can change the wiki and generate slides.'
                    : 'Viewers can read only.'
                }
              >
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="editor">Editor</SelectItem>
                    <SelectItem value="viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={sending}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={sending}>
              {sending ? 'Sending…' : 'Send invite'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
