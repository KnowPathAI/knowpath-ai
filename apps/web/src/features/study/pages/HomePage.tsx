import { Link } from 'react-router-dom'
import { ArrowRight, Check, Flame, Layers, Trophy, type LucideIcon } from 'lucide-react'
import { cn } from 'cn'
import { Icon } from '@/components/ui/icon'
import { Progress } from '@/components/ui/progress'
import { studySources, studyStreak, type StudyPath } from '@/mocks/study'
import { CoverImage } from '../CoverImage'
import { StatusBadge } from '../StatusBadge'
import { useStudy } from '../StudySession'
import { pathProgress, pathStatus, stepLink } from '../path-state'
import { STUDY_KINDS, timeAgo } from '../study-kinds'

type Row = { path: StudyPath; progress: ReturnType<typeof pathProgress> }

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function HomePage() {
  const session = useStudy()
  const rows: Row[] = session.paths.map((path) => ({ path, progress: pathProgress(path, session.scores) }))
  const active = rows.filter((row) => pathStatus(row.progress) === 'in-progress')
  const fresh = rows.filter((row) => pathStatus(row.progress) === 'not-started')
  const resume = (active.length ? active : fresh).slice(0, 2)
  const explore = rows.filter((row) => !resume.includes(row) && pathStatus(row.progress) !== 'completed')
  const scores = Object.values(session.scores)
  const average = scores.length ? `${Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)}%` : '–'

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 p-4 sm:p-8 xl:grid-cols-[minmax(0,1fr)_18rem] [&>*]:min-w-0">
      <div className="grid grid-cols-1 content-start gap-10 [&>*]:min-w-0">
        <section aria-label="Continue learning" className="grid grid-cols-1 gap-4 [&>*]:min-w-0">
          <div className="grid gap-2">
            <p className="text-sm font-medium text-primary">Learning overview</p>
            <h1 className="text-3xl font-semibold tracking-tight">Your study space</h1>
            <p className="max-w-xl text-muted-foreground">Pick up where you left off, or follow a new question.</p>
            <h2 className="mt-4 text-lg font-semibold">Continue learning</h2>
          </div>
          {resume.length === 0 ? (
            <p className="text-muted-foreground">You finished every path.</p>
          ) : (
            <ul className={cn('grid grid-cols-1 gap-4', resume.length > 1 && 'md:grid-cols-2')}>
              {resume.map((row) => (
                <li key={row.path.id}>
                  <ResumeCard row={row} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-label="Recent activity" className="grid grid-cols-1 gap-3 [&>*]:min-w-0">
          <h2 className="text-xl font-semibold tracking-tight">Recent activity</h2>
          <ul className="grid divide-y divide-border">
            {session.activity.slice(0, 4).map((entry) => {
              const kind = STUDY_KINDS[entry.kind]
              return (
                <li key={entry.id}>
                  <Link
                    to={
                      stepLink(entry.pathId, entry.topic, 'learn', entry.kind) +
                      (entry.itemId ? `&item=${entry.itemId}` : '')
                    }
                    className="group flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg px-2 py-4 outline-none transition-colors hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', kind.chip)}>
                      <Icon icon={kind.icon} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium [overflow-wrap:anywhere] group-hover:text-primary">
                        {entry.name}
                      </span>
                      <span className="block text-sm text-muted-foreground [overflow-wrap:anywhere]">
                        {kind.label} · {entry.detail}
                      </span>
                    </span>
                    <time
                      dateTime={new Date(entry.at).toISOString()}
                      className="w-full shrink-0 pl-14 text-xs text-muted-foreground sm:ml-auto sm:w-auto sm:pl-0"
                    >
                      {timeAgo(entry.at)}
                    </time>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        {explore.length > 0 && (
          <section aria-label="More paths" className="grid grid-cols-1 gap-4 [&>*]:min-w-0">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold tracking-tight">More paths</h2>
              <Link to="/study/paths" className="text-sm font-medium text-primary">
                See all
              </Link>
            </div>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {explore.map((row) => (
                <li key={row.path.id}>
                  <ExploreCard row={row} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <aside
        aria-label="Your progress"
        className="grid grid-cols-1 content-start gap-4 sm:grid-cols-2 xl:grid-cols-1 [&>*]:min-w-0"
      >
        <section
          aria-label="Streak"
          className="grid content-start gap-5 rounded-2xl border border-primary/15 bg-primary-soft/50 p-5"
        >
          <div className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-background text-primary">
              <Icon icon={Flame} size="md" />
            </span>
            <div>
              <p className="text-sm text-primary">Keep the habit</p>
              <p className="text-3xl font-semibold tracking-tight tabular-nums">{studyStreak.days} days</p>
            </div>
          </div>
          <ol aria-label="This week" className="grid grid-cols-7 gap-1">
            {studyStreak.week.map((studied, i) => (
              <li
                key={DAYS[i]}
                aria-label={`${DAYS[i]}: ${studied ? 'studied' : 'no study'}${i === studyStreak.today ? ', today' : ''}`}
                className="grid justify-items-center gap-1.5 text-xs text-muted-foreground"
              >
                <span
                  className={cn(
                    'flex size-8 items-center justify-center rounded-full',
                    studied ? 'bg-primary text-primary-foreground' : 'bg-background/70',
                    i === studyStreak.today && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
                  )}
                >
                  {studied && <Icon icon={Check} className="size-4" />}
                </span>
                <span className={cn(i === studyStreak.today && 'font-semibold text-foreground')}>
                  {DAYS[i].slice(0, 2)}
                </span>
              </li>
            ))}
          </ol>
          <p className="text-xs text-muted-foreground">A sample study week · one session at a time.</p>
        </section>

        <section
          aria-label="Stats"
          className="grid grid-cols-2 content-start gap-4 rounded-2xl border border-border p-5 sm:grid-cols-1 xl:grid-cols-2"
        >
          <Stat icon={Layers} label="Cards viewed" value={String(session.reviewed.length)} />
          <Stat icon={Trophy} label="Best-score average" value={average} />
        </section>
      </aside>
    </div>
  )
}

function Stat({ icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="grid min-w-0 gap-2">
      <Icon icon={icon} className="text-muted-foreground" />
      <p className="text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}

function ResumeCard({ row }: { row: Row }) {
  const { path, progress } = row
  const next = progress.next === -1 ? 0 : progress.next
  return (
    <Link
      to={`/study/paths/${path.id}/learn`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-background outline-none transition-shadow hover:shadow-card focus-visible:ring-2 focus-visible:ring-ring/40 sm:flex-row"
    >
      <CoverImage coverKey={path.id} src={path.cover} className="h-32 w-full shrink-0 sm:h-auto sm:w-36" />
      <div className="grid min-w-0 flex-1 gap-3 p-4">
        <div className="min-w-0">
          <p className="text-lg font-semibold [overflow-wrap:anywhere]">{path.title}</p>
          <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
            Next: {studySources[path.topics[next]].title}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Progress value={progress.percent} aria-label={`${path.title} completed`} className="h-2 flex-1" />
          <span className="text-sm font-medium tabular-nums">{progress.percent}%</span>
        </div>
        <span className="flex items-center gap-1 text-sm font-medium text-primary">
          {progress.percent === 0 ? 'Start' : 'Resume'}
          <Icon icon={ArrowRight} className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}

function ExploreCard({ row }: { row: Row }) {
  const { path, progress } = row
  return (
    <Link
      to={`/study/paths/${path.id}`}
      className="group grid h-full min-w-0 grid-cols-1 overflow-hidden rounded-2xl border border-border bg-background outline-none transition-shadow hover:shadow-card focus-visible:ring-2 focus-visible:ring-ring/40"
    >
      <CoverImage coverKey={path.id} src={path.cover} className="h-40">
        <StatusBadge status={pathStatus(progress)} className="absolute top-3 left-3" />
      </CoverImage>
      <div className="grid min-w-0 grid-cols-1 gap-1 p-4">
        <p className="text-lg font-semibold [overflow-wrap:anywhere] group-hover:text-primary">{path.title}</p>
        <p className="text-sm text-muted-foreground">
          {path.topics.length} {path.topics.length === 1 ? 'topic' : 'topics'} · {path.minutes} min · {path.level}
        </p>
      </div>
    </Link>
  )
}
