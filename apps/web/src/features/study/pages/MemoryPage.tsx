import { useState } from 'react'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Field } from '@/components/ui/field'
import { Textarea } from '@/components/ui/input'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { EmptyState } from '@/components/shared/empty-state'
import { memoryLayers, type MemoryEntry, type MemoryLayer } from '@/mocks/study'
import { StudyPage } from '../StudyPage'
import { useStudy } from '../StudySession'
const labels = { events: 'Events', insights: 'Evidence-linked insights', profile: 'Learner profile' }
const memorySchema = z.object({ text: z.string().trim().min(1, 'Enter memory content.') })
export function MemoryPage() {
  const session = useStudy()
  const [layer, setLayer] = useState<MemoryLayer>('insights')
  const [editing, setEditing] = useState<MemoryEntry | null>(null)
  const form = useForm<z.infer<typeof memorySchema>>({
    resolver: zodResolver(memorySchema),
    defaultValues: { text: '' },
  })
  const [removing, setRemoving] = useState<MemoryEntry | null>(null)
  const entries = session.memory.filter((e) => e.layer === layer)
  return (
    <StudyPage
      title="Learner memory"
      description="Inspect the evidence behind your learning profile and correct what it remembers."
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="Memory layer">
        {memoryLayers.map((l) => (
          <Button
            key={l}
            variant={layer === l ? 'soft' : 'outline'}
            aria-pressed={layer === l}
            onClick={() => setLayer(l)}
          >
            {labels[l]}
          </Button>
        ))}
      </div>
      {entries.length === 0 ? (
        <EmptyState title="No memory in this layer" description="New learning activity will appear here." />
      ) : (
        entries.map((e) => (
          <Card key={e.id} className="grid gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-semibold">{e.title}</h2>
              {e.edited && <Badge tone="info">Edited by you</Badge>}
            </div>
            <p className="text-sm leading-relaxed">{e.text}</p>
            {e.evidence.length > 0 && (
              <details>
                <summary className="cursor-pointer text-sm text-primary">View evidence ({e.evidence.length})</summary>
                <ul className="mt-3 grid gap-2">
                  {e.evidence.map((id) => {
                    const event = session.memory.find((m) => m.id === id)
                    return (
                      <li key={id} className="rounded-lg bg-rail p-3 text-sm">
                        <strong>{event?.title}</strong>
                        <p>{event?.text}</p>
                      </li>
                    )
                  })}
                </ul>
              </details>
            )}
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setEditing(e)
                  form.reset({ text: e.text })
                }}
              >
                Edit
              </Button>
              <Button variant="danger" onClick={() => setRemoving(e)}>
                Delete
              </Button>
            </div>
          </Card>
        ))
      )}
      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null)
        }}
      >
        <DialogContent title="Edit memory" description="Changes apply to this demo session.">
          <form
            className="grid gap-4"
            onSubmit={form.handleSubmit(({ text }) => {
              if (!editing) return
              session.setMemory(session.memory.map((m) => (m.id === editing.id ? { ...m, text, edited: true } : m)))
              setEditing(null)
              toast.success('Memory updated')
            })}
          >
            <Field label="Memory content" htmlFor="memory-content" error={form.formState.errors.text?.message}>
              <Textarea id="memory-content" rows={5} {...form.register('text')} />
            </Field>
            <Button>Save changes</Button>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title="Delete this memory?"
        description="Dependent insights and profile entries will also be removed from this session."
        confirmLabel="Delete memory"
        destructive
        onConfirm={() => {
          if (!removing) return
          session.setMemory(session.memory.filter((m) => m.id !== removing.id && !m.evidence.includes(removing.id)))
          setRemoving(null)
          toast.success('Memory deleted')
        }}
      />
    </StudyPage>
  )
}
