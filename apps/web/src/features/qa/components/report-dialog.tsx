import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/input'

export type ReportKind = 'answer' | 'citation'

export function ReportDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (kind: ReportKind, note: string) => void
}) {
  const [kind, setKind] = useState<ReportKind>('answer')
  const [note, setNote] = useState('')
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Report a problem" description="Tell us what looks wrong so it can be checked.">
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit(kind, note.trim())
          }}
        >
          <RadioGroup value={kind} onValueChange={(value) => setKind(value as ReportKind)} aria-label="What is wrong">
            <div className="flex items-center gap-3">
              <RadioItem id="report-answer" value="answer" />
              <Label htmlFor="report-answer">The answer is wrong</Label>
            </div>
            <div className="flex items-center gap-3">
              <RadioItem id="report-citation" value="citation" />
              <Label htmlFor="report-citation">A citation does not support the answer</Label>
            </div>
          </RadioGroup>
          <Field label="Note (optional)">
            <Textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="What did you expect?"
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Send report</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
