import { Link } from 'react-router-dom'
import { Clock, GraduationCap, ListChecks } from 'lucide-react'
import { Icon } from '@/components/ui/icon'
import { Progress } from '@/components/ui/progress'
import type { StudyPath } from '@/mocks/study'
import { CoverImage } from './CoverImage'
import { StatusBadge } from './StatusBadge'
import { pathStatus, type pathProgress } from './path-state'

type Progress = ReturnType<typeof pathProgress>

// Catalog card with a large cover photo.
export function PathCard({ path, progress }: { path: StudyPath; progress: Progress }) {
  return (
    <Link
      to={`/study/paths/${path.id}`}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-background outline-none transition-shadow hover:shadow-card focus-visible:ring-2 focus-visible:ring-ring/40"
    >
      <CoverImage coverKey={path.id} src={path.cover} className="h-44">
        <StatusBadge status={pathStatus(progress)} className="absolute top-3 left-3" />
      </CoverImage>
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
        <div className="grid min-w-0 grid-cols-1 gap-1 [overflow-wrap:anywhere]">
          <h2 className="text-lg font-semibold group-hover:text-primary">{path.title}</h2>
          <p className="text-sm text-muted-foreground">{path.category}</p>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <Icon icon={ListChecks} className="size-4" />
            {path.topics.length} {path.topics.length === 1 ? 'topic' : 'topics'}
          </li>
          <li className="flex items-center gap-1.5">
            <Icon icon={Clock} className="size-4" />
            {path.minutes} min
          </li>
          <li className="flex items-center gap-1.5">
            <Icon icon={GraduationCap} className="size-4" />
            {path.level}
          </li>
        </ul>
        <div className="mt-auto flex items-center gap-3">
          <Progress value={progress.percent} aria-label={`${path.title} completed`} className="h-2 flex-1" />
          <span className="text-sm font-medium tabular-nums">{progress.percent}%</span>
        </div>
      </div>
    </Link>
  )
}
