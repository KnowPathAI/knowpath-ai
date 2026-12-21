import { useOutletContext } from 'react-router-dom'
import type { StudyPath, StudyTopic } from '@/mocks/study'
import type { pathProgress } from './path-state'

export type PathContext = {
  path: StudyPath
  step: StudyTopic
  stepIndex: number
  locked: boolean
  progress: ReturnType<typeof pathProgress>
}

export const usePath = () => useOutletContext<PathContext>()
