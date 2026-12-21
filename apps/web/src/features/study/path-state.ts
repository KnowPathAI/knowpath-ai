import type { StudyPath, StudyTopic } from '@/mocks/study'

export type StepState = 'done' | 'ready' | 'locked'

type Scores = Record<string, number>

export function stepStates(path: StudyPath, scores: Scores): StepState[] {
  let open = true
  return path.topics.map((topic) => {
    const done = (scores[path.id + ':' + topic] ?? 0) >= path.threshold
    const state: StepState = done ? 'done' : open ? 'ready' : 'locked'
    if (!done) open = false
    return state
  })
}

export function pathProgress(path: StudyPath, scores: Scores) {
  const states = stepStates(path, scores)
  const done = states.filter((state) => state === 'done').length
  const next = states.findIndex((state) => state !== 'done')
  return { done, total: states.length, percent: Math.round((done / states.length) * 100), states, next }
}

export function stepLink(
  pathId: string,
  topic: StudyTopic,
  tool: '' | 'learn' = '',
  mode?: 'cards' | 'quiz' | 'explain',
) {
  return `/study/paths/${pathId}${tool ? '/' + tool : ''}?step=${topic}${tool && mode ? '&mode=' + mode : ''}`
}

export type PathStatus = 'not-started' | 'in-progress' | 'completed'

export function pathStatus(progress: { percent: number }): PathStatus {
  return progress.percent === 100 ? 'completed' : progress.percent > 0 ? 'in-progress' : 'not-started'
}
