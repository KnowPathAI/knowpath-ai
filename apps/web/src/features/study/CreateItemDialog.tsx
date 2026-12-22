import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Check, Loader2, Sparkles } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { studySourceOptions, studyFlashcards, studyQuizzes } from '@/mocks/study'
import { useStudy, type StudyMode } from './StudySession'
import { STUDY_KINDS } from './study-kinds'

const STEPS = ['Reading the source', 'Picking the key ideas', 'Writing the content']
const schema = z.object({ name: z.string().trim().max(100, 'Use 100 characters or fewer.') })

// Generates a deck, quiz or Feynman exercise from a source. Generation is simulated in this mock.
export function CreateItemDialog({
  kind,
  pathId,
  onClose,
}: {
  kind: StudyMode | null
  pathId: string
  onClose: () => void
}) {
  const session = useStudy()
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: '' } })
  const name = useWatch({ control: form.control, name: 'name' })
  const [source, setSource] = useState(studySourceOptions[0].id)
  const pickedSource = studySourceOptions.find((option) => option.id === source) ?? studySourceOptions[0]
  const count =
    kind === 'cards'
      ? studyFlashcards.filter((card) => card.topic === pickedSource.topics[0]).length
      : kind === 'quiz'
        ? studyQuizzes[pickedSource.topics[0]].length
        : 1
  const [step, setStep] = useState(-1)
  const busy = step >= 0
  const info = kind ? STUDY_KINDS[kind] : null

  const finish = () => {
    if (!kind) return
    const picked = studySourceOptions.find((option) => option.id === source) ?? studySourceOptions[0]
    session.addItem({
      id: `item-${crypto.randomUUID()}`,
      pathId,
      kind,
      topic: picked.topics[0],
      name: name.trim() || `${picked.title} ${kind === 'cards' ? 'deck' : kind === 'quiz' ? 'quiz' : 'exercise'}`,
      count: kind === 'explain' ? 1 : count,
    })
    toast.success(`${STUDY_KINDS[kind].label} created`)
    setStep(-1)
    form.reset()
    onClose()
  }

  useEffect(() => {
    if (step < 0) return
    const timer = setTimeout(() => (step + 1 < STEPS.length ? setStep(step + 1) : finish()), 500)
    return () => clearTimeout(timer)
  }, [step]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Dialog open={kind !== null} onOpenChange={(open) => !open && !busy && onClose()}>
      {info && kind && (
        <DialogContent
          title={`New ${info.label.toLowerCase()}`}
          description="Choose a source to preview a sample study item. AI generation is simulated."
          closeDisabled={busy}
        >
          {busy ? (
            <ol aria-label="Generating" className="grid gap-3 py-2">
              {STEPS.map((label, i) => (
                <li key={label} className="flex items-center gap-3 text-sm">
                  <Icon
                    icon={i < step ? Check : i === step ? Loader2 : Sparkles}
                    className={cn(
                      i < step ? 'text-success' : i === step ? 'animate-spin text-primary' : 'text-muted-foreground',
                    )}
                  />
                  <span className={i > step ? 'text-muted-foreground' : ''}>{label}</span>
                </li>
              ))}
            </ol>
          ) : (
            <form className="grid gap-5" onSubmit={form.handleSubmit(() => setStep(0))}>
              <Field
                label="Name"
                htmlFor="item-name"
                hint="Optional · up to 100 characters"
                error={form.formState.errors.name?.message}
              >
                <Input
                  id="item-name"
                  placeholder={`e.g. ${kind === 'quiz' ? 'Chapter 3 check' : kind === 'cards' ? 'Key terms' : 'Explain the main idea'}`}
                  maxLength={100}
                  {...form.register('name')}
                />
              </Field>
              <fieldset className="grid gap-2">
                <legend className="mb-2 text-sm font-medium">Source</legend>
                <div className="grid max-h-56 gap-1 overflow-y-auto">
                  {studySourceOptions.map((option) => (
                    <label
                      key={option.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm',
                        source === option.id ? 'border-primary bg-primary-soft/40' : 'border-border hover:bg-surface',
                      )}
                    >
                      <input
                        type="radio"
                        name="source"
                        className="accent-primary"
                        checked={source === option.id}
                        onChange={() => setSource(option.id)}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{option.title}</span>
                        <span className="block truncate text-xs text-muted-foreground">{option.meta}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <p className="rounded-lg bg-surface p-3 text-sm text-muted-foreground">
                This preview uses {count} sample{' '}
                {kind === 'cards' ? 'cards' : kind === 'quiz' ? 'questions' : 'exercise'} about{' '}
                {pickedSource.topics[0].replace('-', ' ')}. Custom AI content will be available when generation is
                connected.
              </p>
              <Button type="submit" className="justify-self-end">
                <Icon icon={Sparkles} />
                Generate
              </Button>
            </form>
          )}
        </DialogContent>
      )}
    </Dialog>
  )
}
