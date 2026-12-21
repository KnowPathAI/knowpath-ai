import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Check, Loader2, Sparkles } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { studySourceOptions } from '@/mocks/study'
import { useStudy, type StudyMode } from './StudySession'
import { STUDY_KINDS } from './study-kinds'

const COUNTS: Record<StudyMode, number[]> = { cards: [5, 10, 20], quiz: [5, 10, 15], explain: [] }
const STEPS = ['Reading the source', 'Picking the key ideas', 'Writing the content']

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
  const [name, setName] = useState('')
  const [source, setSource] = useState(studySourceOptions[0].id)
  const [count, setCount] = useState(10)
  const [step, setStep] = useState(-1)
  const busy = step >= 0
  const info = kind ? STUDY_KINDS[kind] : null

  const finish = () => {
    if (!kind) return
    const picked = studySourceOptions.find((option) => option.id === source) ?? studySourceOptions[0]
    session.addItem({
      id: `item-${Date.now()}`,
      pathId,
      kind,
      topic: picked.topics[0],
      name: name.trim() || `${picked.title} ${kind === 'cards' ? 'deck' : kind === 'quiz' ? 'quiz' : 'exercise'}`,
      count: kind === 'explain' ? 1 : count,
    })
    toast.success(`${STUDY_KINDS[kind].label} created`)
    setStep(-1)
    setName('')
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
        <DialogContent title={`New ${info.label.toLowerCase()}`} description="Pick a source and AI writes it for you.">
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
            <form
              className="grid gap-5"
              onSubmit={(event) => {
                event.preventDefault()
                setStep(0)
              }}
            >
              <Field label="Name" htmlFor="item-name" hint="Optional">
                <Input
                  id="item-name"
                  placeholder={`e.g. ${kind === 'quiz' ? 'Chapter 3 check' : kind === 'cards' ? 'Key terms' : 'Explain the main idea'}`}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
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
              {COUNTS[kind].length > 0 && (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">{kind === 'cards' ? 'Cards' : 'Questions'}</legend>
                  <div className="flex gap-2">
                    {COUNTS[kind].map((n) => (
                      <Button
                        key={n}
                        type="button"
                        variant={count === n ? 'soft' : 'outline'}
                        aria-pressed={count === n}
                        onClick={() => setCount(n)}
                      >
                        {n}
                      </Button>
                    ))}
                  </div>
                </fieldset>
              )}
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
