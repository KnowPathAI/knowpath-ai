import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Plus } from 'lucide-react'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { EmptyState } from '@/components/shared/empty-state'
import { studyFlashcards, studyLibraryNames, studyQuizzes, studySources, type StudyTopic } from '@/mocks/study'
import { CardsPhase } from './phases/CardsPhase'
import { ExplainPhase } from './phases/ExplainPhase'
import { QuizPhase } from './phases/QuizPhase'
import { CoverImage } from './CoverImage'
import { CreateItemDialog } from './CreateItemDialog'
import { useStudy, type StudyMode } from './StudySession'
import { usePath } from './path-context'
import { stepLink } from './path-state'
import { STUDY_KINDS } from './study-kinds'

type Filter = 'all' | StudyMode

type Item = {
  id: string
  kind: StudyMode
  topic: StudyTopic
  name: string
  meta: string
  status: string
  done: boolean
  fresh: boolean
}

// A learning path is a library: every flashcard deck, quiz and Feynman exercise is open, and the learner picks.
export function LearnPage() {
  const { path, step } = usePath()
  const session = useStudy()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const asked = params.get('mode')
  const mode: StudyMode | null = asked === 'cards' || asked === 'quiz' || asked === 'explain' ? asked : null
  const library = `/study/paths/${path.id}/learn`
  const custom = session.items.find(
    (item) => item.id === params.get('item') && item.pathId === path.id && item.kind === mode,
  )

  if (mode) {
    const go = (next: StudyMode) => navigate(stepLink(path.id, step, 'learn', next))
    const name = custom?.name ?? studyLibraryNames[step][mode]
    return (
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-3 text-sm sm:px-6">
          <Link
            to={library}
            className="flex shrink-0 items-center gap-2 font-medium outline-none hover:text-primary focus-visible:text-primary"
          >
            <Icon icon={ArrowLeft} />
            Library
          </Link>
          <span aria-hidden className="text-muted-foreground">
            /
          </span>
          <span className="truncate text-muted-foreground">{name}</span>
        </header>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          {mode === 'cards' && <CardsPhase key={step} step={step} title={name} onDone={() => go('quiz')} />}
          {mode === 'quiz' && <QuizPhase key={step} title={name} />}
          {mode === 'explain' && <ExplainPhase key={step} topic={step} title={name} />}
        </div>
      </div>
    )
  }

  const base: Item[] = (['cards', 'quiz', 'explain'] as StudyMode[]).flatMap((kind) =>
    path.topics.map((topic) => {
      let meta = ''
      let status = 'Not started'
      let done = false
      if (kind === 'quiz') {
        const best = session.scores[path.id + ':' + topic]
        meta = `${studyQuizzes[topic].length} questions`
        done = (best ?? 0) >= path.threshold
        status = best === undefined ? status : done ? `Passed · ${best}%` : `Best ${best}%`
      } else if (kind === 'cards') {
        const cards = studyFlashcards.filter((card) => card.topic === topic)
        const seen = cards.filter((card) => session.reviewed.includes(card.id)).length
        meta = `${cards.length} cards`
        done = seen === cards.length
        status = done ? 'Completed' : seen ? `${seen}/${cards.length} viewed` : status
      } else {
        const tries = session.explanations[path.id + ':' + topic]?.length ?? 0
        meta = 'AI chat'
        status = tries ? `${tries} ${tries === 1 ? 'attempt' : 'attempts'}` : status
      }
      return { id: kind + topic, kind, topic, name: studyLibraryNames[topic][kind], meta, status, done, fresh: false }
    }),
  )
  const added: Item[] = session.items
    .filter((item) => item.pathId === path.id)
    .map((item) => {
      const best = session.scores[path.id + ':' + item.topic]
      const cards = studyFlashcards.filter((card) => card.topic === item.topic)
      const seen = cards.filter((card) => session.reviewed.includes(card.id)).length
      const tries = session.explanations[path.id + ':' + item.topic]?.length ?? 0
      const done = item.kind === 'quiz' ? (best ?? 0) >= path.threshold : item.kind === 'cards' && seen === cards.length
      const status =
        item.kind === 'quiz'
          ? best === undefined
            ? 'Not started'
            : `Best ${best}%`
          : item.kind === 'cards'
            ? `${seen}/${cards.length} viewed`
            : `${tries} drafts`
      return {
        id: item.id,
        kind: item.kind,
        topic: item.topic,
        name: item.name,
        meta:
          item.kind === 'cards'
            ? `${item.count} cards`
            : item.kind === 'quiz'
              ? `${item.count} questions`
              : 'Sample chat',
        status,
        done,
        fresh: true,
      }
    })
  return <Library pathTitle={path.title} pathId={path.id} items={[...added, ...base]} />
}

function Library({ pathTitle, pathId, items }: { pathTitle: string; pathId: string; items: Item[] }) {
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState<StudyMode | null>(null)
  const rows = items.filter(
    (item) =>
      (filter === 'all' || item.kind === filter) && item.name.toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="grid grid-cols-1 gap-6 p-4 sm:p-8 [&>*]:min-w-0">
        <div className="grid gap-2">
          <Link
            to="/study/paths"
            className="flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground outline-none hover:text-primary focus-visible:text-primary"
          >
            <Icon icon={ArrowLeft} />
            Learning paths
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="min-w-0 text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]">{pathTitle}</h1>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button>
                  <Icon icon={Plus} />
                  New
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {(['cards', 'quiz', 'explain'] as StudyMode[]).map((kind) => (
                  <DropdownMenuItem key={kind} onSelect={() => setCreating(kind)}>
                    <Icon icon={STUDY_KINDS[kind].icon} className={STUDY_KINDS[kind].text} />
                    {STUDY_KINDS[kind].label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-border">
          <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
            <TabsList className="border-b-0">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="cards">Cards</TabsTrigger>
              <TabsTrigger value="quiz">Quiz</TabsTrigger>
              <TabsTrigger value="explain">Feynman</TabsTrigger>
            </TabsList>
          </Tabs>
          <SearchInput
            aria-label="Search the library"
            placeholder="Search…"
            className="mb-2 w-full sm:w-64"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <p role="status" className="-mt-2 text-sm text-muted-foreground">
          {rows.length} {rows.length === 1 ? 'item' : 'items'}
        </p>
        {rows.length === 0 ? (
          <EmptyState title="Nothing matches" description="Clear the search or switch the tab." />
        ) : (
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((item) => {
              const kind = STUDY_KINDS[item.kind]
              return (
                <li key={item.id}>
                  <Link
                    to={stepLink(pathId, item.topic, 'learn', item.kind) + (item.fresh ? `&item=${item.id}` : '')}
                    className="group grid h-full overflow-hidden rounded-2xl border border-border bg-background outline-none transition-shadow hover:shadow-card focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    <CoverImage coverKey={item.id} className="h-40">
                      <span
                        className={cn(
                          'absolute top-3 left-3 flex items-center gap-1.5 rounded-lg bg-background px-2 py-1 text-xs font-semibold',
                          kind.text,
                        )}
                      >
                        <Icon icon={kind.icon} className="size-3.5" />
                        {kind.label}
                      </span>
                      {item.fresh && <Badge className="absolute top-3 right-3 bg-background">New</Badge>}
                    </CoverImage>
                    <div className="grid content-between gap-2 p-4">
                      <p className="text-lg font-semibold group-hover:text-primary [overflow-wrap:anywhere]">
                        {item.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {studySources[item.topic].title} · {item.meta}
                      </p>
                      <p
                        className={cn(
                          'flex items-center gap-1.5 text-sm',
                          item.done ? 'font-medium text-success' : 'text-muted-foreground',
                        )}
                      >
                        {item.done && <Icon icon={CheckCircle2} className="size-4" />}
                        {item.status}
                      </p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
      <CreateItemDialog key={creating ?? 'closed'} kind={creating} pathId={pathId} onClose={() => setCreating(null)} />
    </div>
  )
}
