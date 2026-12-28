import { Navigate, Outlet, useLocation, useParams, useSearchParams } from 'react-router-dom'
import type { StudyTopic } from '@/mocks/study'
import { useStudy } from './StudySession'
import { pathProgress } from './path-state'
import type { PathContext } from './path-context'

// Resolves the path and the current step for its child screens.
export function PathLayout() {
  const { pathId } = useParams()
  const session = useStudy()
  const [params] = useSearchParams()
  const location = useLocation()
  const path = session.paths.find((item) => item.id === pathId)
  if (!path) return <Navigate to="/study/paths" replace />

  const learning = location.pathname.endsWith('/learn')
  const progress = pathProgress(path, session.scores)
  const fallback = path.topics[progress.next === -1 ? path.topics.length - 1 : progress.next]
  const custom = session.items.find(
    (item) => item.id === params.get('item') && item.pathId === path.id && item.kind === params.get('mode'),
  )
  const asked = params.get('step') as StudyTopic | null
  // A generated source topic remains valid when switching tools without its item ID.
  const availableTopics = new Set([
    ...path.topics,
    ...session.items.filter((item) => item.pathId === path.id).map((item) => item.topic),
  ])
  const step = custom?.topic ?? (asked && availableTopics.has(asked) ? asked : fallback)
  // Pin the step in the URL so finishing a quiz does not move the learner to the next step.
  if (learning && asked !== step) {
    const next = new URLSearchParams(params)
    next.set('step', step)
    return <Navigate to={{ pathname: location.pathname, search: `?${next}` }} replace />
  }
  const context: PathContext = { path, step, progress, itemId: custom?.id }
  return <Outlet context={context} />
}
