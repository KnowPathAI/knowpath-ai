import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { UnsavedChangesDialog } from '@/components/shared/unsaved-changes-dialog'
import { FormField } from '@/components/shared/form-field'
import { ApiKeyRow } from '@/components/shared/api-key-row'
import { SecretReveal } from '@/components/shared/secret-reveal'
import { CopyButton } from '@/components/shared/copy-button'
import { UsageMeter } from '@/components/shared/usage-meter'
import { OtpInput } from '@/components/shared/otp-input'
import { MemberRow } from '@/components/shared/member-row'
import { Block, DocPage } from './Block'

const schema = z.object({ name: z.string().min(1, 'Enter a workspace name.') })
export function WorkflowsPage() {
  const [confirm, setConfirm] = useState(false)
  const [unsaved, setUnsaved] = useState(false)
  const [fail, setFail] = useState(false)
  const [message, setMessage] = useState('')
  const [keyVisible, setKeyVisible] = useState(true)
  const [otp, setOtp] = useState('')
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: '' } })
  return (
    <DocPage
      title="Actions & forms"
      description="Confirmation, unsaved edits, secrets, usage and schema-validated field patterns."
    >
      <Block title="Confirmation and unsaved edits">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="danger" onClick={() => setConfirm(true)}>
            Delete sample source
          </Button>
          <Button type="button" variant="outline" onClick={() => setUnsaved(true)}>
            Leave sample editor
          </Button>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={fail} onChange={(event) => setFail(event.target.checked)} /> Simulate action
          failure
        </label>
        <ConfirmDialog
          open={confirm}
          onOpenChange={setConfirm}
          title="Delete this source?"
          description="This sample action illustrates a destructive confirmation."
          destructive
          confirmLabel="Delete source"
          onConfirm={() => {
            if (fail) throw new Error('Sample failure')
            setMessage('Sample source deleted.')
          }}
        />
        <UnsavedChangesDialog
          open={unsaved}
          onOpenChange={setUnsaved}
          onDiscard={() => setMessage('Sample edits discarded.')}
          onSave={() => {
            if (fail) throw new Error('Sample failure')
            setMessage('Sample edits saved.')
          }}
        />
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      </Block>
      <Block title="Schema-validated form">
        <form
          className="grid max-w-md gap-3"
          noValidate
          onSubmit={form.handleSubmit((data) => setMessage(`Saved workspace: ${data.name}`))}
        >
          <FormField
            control={form.control}
            name="name"
            label="Workspace name"
            hint="Visible to workspace members."
            render={(field) => <Input {...field} />}
          />
          <Button type="submit" variant="outline" className="justify-self-start">
            Save workspace
          </Button>
        </form>
      </Block>
      <Block title="Clipboard and secrets">
        <CopyButton value="https://example.test/shared/wiki" label="Copy sample link" />
        {keyVisible ? (
          <ApiKeyRow
            value="sample_key_for_design_preview"
            label="Study bot"
            scope="Read only"
            expiresLabel="Expires in 30 days"
            onRevoke={() => setKeyVisible(false)}
          />
        ) : (
          <Button type="button" variant="outline" onClick={() => setKeyVisible(true)}>
            Reset sample key
          </Button>
        )}
        <SecretReveal label="One-time sample token" value="sample_one_time_token" secretId="sample-token" revealOnce />
      </Block>
      <Block title="Usage and quotas">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <UsageMeter label="Monthly tokens" used={8500} limit={10000} unit="tokens" />
          <UsageMeter label="Source storage" used={120} limit={100} unit="MB" />
          <UsageMeter label="Personal notes" used={36} unit="pages" />
          <UsageMeter label="Video generation" used={0} limit={0} unit="jobs" />
        </div>
      </Block>
      <Block title="Verification code">
        <OtpInput value={otp} onChange={setOtp} />
        <p className="text-sm text-muted-foreground">Paste a code or type it. Focus moves forward on its own.</p>
        <OtpInput value="4829" onChange={() => undefined} invalid label="Invalid code example" />
      </Block>
      <Block title="Workspace members">
        <ul className="divide-y divide-border">
          <MemberRow name="Nguyen Huu Minh Tuan" email="tuan@example.edu" role="owner" isYou />
          <MemberRow
            name="Pham Dang Khoa"
            email="khoa@example.edu"
            role="editor"
            onRoleChange={() => undefined}
            onRemove={() => undefined}
          />
          <MemberRow name="Hai Dang" email="dang@example.edu" role="viewer" pending onRemove={() => undefined} />
        </ul>
      </Block>
    </DocPage>
  )
}
