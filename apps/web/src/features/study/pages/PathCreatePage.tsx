import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, Check, ChevronLeft, FileText, Network, Plus, X, type LucideIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Field } from '@/components/ui/field'
import { Input, SearchInput, Textarea } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { EmptyState } from '@/components/shared/empty-state'
import { studySourceOptions, type PathKind, type StudySourceOption } from '@/mocks/study'
import { PathCover } from '../PathCover'
import { useStudy } from '../StudySession'

const KINDS: PathKind[] = ['concept', 'query', 'entity']
const LIMIT = 400
const SWATCH: Record<PathKind, string> = {
  concept: 'bg-type-concept',
  query: 'bg-type-query',
  source: 'bg-type-other',
  entity: 'bg-type-entity',
  overview: 'bg-type-other',
}

type SourceKind = StudySourceOption['kind']

const SOURCE_KINDS: Record<SourceKind, { label: string; icon: LucideIcon }> = {
  page: { label: 'Wiki pages', icon: FileText },
  cluster: { label: 'Clusters', icon: Network },
  document: { label: 'Documents & books', icon: BookOpen },
}

// Two steps like the LMS reference: path overview, then pick what to learn from: pages, clusters or whole documents.
export function PathCreatePage() {
  const session = useStudy()
  const navigate = useNavigate()
  const [step, setStep] = useState<1 | 2>(1)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [goal, setGoal] = useState('')
  const [kind, setKind] = useState<PathKind>('concept')
  const [picked, setPicked] = useState<string[]>([])
  const [tab, setTab] = useState<SourceKind>('page')
  const [query, setQuery] = useState('')
  const chosen = studySourceOptions.filter((option) => picked.includes(option.id))
  const topics = [...new Set(chosen.flatMap((option) => option.topics))]
  const toggle = (id: string) =>
    setPicked((old) => (old.includes(id) ? old.filter((item) => item !== id) : [...old, id]))
  const canContinue = title.trim().length > 0
  const create = () => {
    const id =
      'custom-' +
      title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-') +
      '-' +
      (session.paths.length + 1)
    session.addPath({
      id,
      title: title.trim(),
      goal: goal.trim() || 'A path you assembled from your wiki.',
      threshold: 80,
      topics,
      category: category.trim() || 'My paths',
      level: 'Beginner',
      minutes: topics.length * 10,
      kind,
    })
    toast.success('Learning path created')
    navigate(`/study/paths/${id}`)
  }
  const visible = studySourceOptions.filter(
    (option) => option.kind === tab && option.title.toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <div className="grid min-h-full grid-cols-1 grid-rows-[auto_1fr] [&>*]:min-w-0">
      <header className="sticky top-0 z-10 border-b border-border bg-background">
        <div className="flex items-center gap-3 px-4 py-3">
          <Button variant="outline" size="icon-sm" aria-label="Cancel" asChild>
            <Link to="/study/paths">
              <Icon icon={X} />
            </Link>
          </Button>
          <p className="hidden text-sm font-semibold sm:block">New learning path</p>
          <p className="min-w-0 flex-1 truncate text-center text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Step {step}</span> · {step === 1 ? 'Overview' : 'Add content'}
          </p>
          {step === 2 && (
            <Button variant="outline" size="icon-sm" aria-label="Back to overview" onClick={() => setStep(1)}>
              <Icon icon={ChevronLeft} />
            </Button>
          )}
          {step === 1 ? (
            <Button disabled={!canContinue} onClick={() => setStep(2)}>
              Continue
            </Button>
          ) : (
            <Button disabled={topics.length === 0} onClick={create}>
              Create path
            </Button>
          )}
        </div>
        <div aria-hidden className="grid grid-cols-2 gap-1">
          <span className="h-1 bg-primary" />
          <span className={step === 2 ? 'h-1 bg-primary' : 'h-1 bg-rail'} />
        </div>
      </header>
      {step === 1 ? (
        <section
          aria-label="Path overview"
          className="mx-auto grid w-full max-w-xl grid-cols-1 content-start gap-6 p-4 sm:p-8 [&>*]:min-w-0"
        >
          <PathCover kind={kind} className="h-36 rounded-xl" />
          <div role="group" aria-label="Cover colour" className="-mt-2 flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Cover</span>
            {KINDS.map((item) => (
              <button
                key={item}
                type="button"
                aria-label={`Cover ${item}`}
                aria-pressed={kind === item}
                onClick={() => setKind(item)}
                className={
                  'size-6 rounded-full outline-none ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-ring ' +
                  SWATCH[item] +
                  ' ' +
                  (kind === item ? 'ring-2 ring-foreground' : '')
                }
              />
            ))}
          </div>
          <Field label="Path name" htmlFor="path-name" hint="Required">
            <Input
              id="path-name"
              autoFocus
              placeholder="e.g. Evaluation basics"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </Field>
          <Field label="Category" htmlFor="path-category">
            <Input
              id="path-category"
              placeholder="e.g. Machine learning"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            />
          </Field>
          <Field label="Description" htmlFor="path-goal" hint={`${goal.length}/${LIMIT}`}>
            <Textarea
              id="path-goal"
              rows={4}
              maxLength={LIMIT}
              placeholder="What will you be able to do after this path?"
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
            />
          </Field>
        </section>
      ) : (
        <section
          aria-label="Add content"
          className="mx-auto grid w-full max-w-5xl grid-cols-1 content-start gap-4 p-4 sm:p-8 lg:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0"
        >
          <div className="grid grid-cols-1 content-start gap-4 rounded-xl border border-border p-4 [&>*]:min-w-0">
            <h2 className="font-semibold">What do you want to learn from?</h2>
            <Tabs value={tab} onValueChange={(value) => setTab(value as SourceKind)}>
              <TabsList className="flex-wrap">
                {(Object.keys(SOURCE_KINDS) as SourceKind[]).map((kind) => (
                  <TabsTrigger key={kind} value={kind}>
                    {SOURCE_KINDS[kind].label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <SearchInput
              aria-label="Search sources"
              placeholder="Search…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {visible.length === 0 ? (
              <EmptyState title="Nothing found" description="Try another search or tab." />
            ) : (
              <ul className="grid gap-1">
                {visible.map((option) => {
                  const on = picked.includes(option.id)
                  return (
                    <li key={option.id}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(option.id)}
                        className={
                          'flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40 ' +
                          (on ? 'border-primary bg-primary-soft/40' : 'border-transparent hover:bg-rail')
                        }
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-rail text-muted-foreground">
                          <Icon icon={SOURCE_KINDS[option.kind].icon} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{option.title}</span>
                          <span className="block truncate text-xs text-muted-foreground">{option.meta}</span>
                        </span>
                        <Icon icon={on ? Check : Plus} className={on ? 'text-primary' : 'text-muted-foreground'} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
          <div className="grid content-start gap-3 rounded-xl border border-border p-4 lg:sticky lg:top-20 lg:self-start">
            <h2 className="flex items-center gap-2 font-semibold">
              Selected <Badge tone="neutral">{chosen.length}</Badge>
            </h2>
            {chosen.length === 0 ? (
              <p className="text-sm text-muted-foreground">Pick at least one page, cluster or document.</p>
            ) : (
              <>
                <ul className="grid gap-2">
                  {chosen.map((option) => (
                    <li key={option.id} className="flex items-center gap-2 text-sm">
                      <Icon icon={SOURCE_KINDS[option.kind].icon} className="text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate">{option.title}</span>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${option.title}`}
                        onClick={() => toggle(option.id)}
                      >
                        <Icon icon={X} />
                      </Button>
                    </li>
                  ))}
                </ul>
                <p className="border-t border-border pt-3 text-sm text-muted-foreground">
                  {topics.length} {topics.length === 1 ? 'topic' : 'topics'} · the library gets flashcards, a quiz and a
                  Feynman exercise for each.
                </p>
              </>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
