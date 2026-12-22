import { useOutletContext } from 'react-router-dom'
import type { StudyPath, StudyTopic } from '@/mocks/study'
import type { pathProgress } from './path-state'

export type PathContext = {
  path: StudyPath
  itemId?: string
  step: StudyTopic
  progress: ReturnType<typeof pathProgress>
}

export const usePath = () => useOutletContext<PathContext>()
