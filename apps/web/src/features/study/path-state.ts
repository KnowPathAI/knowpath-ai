import type { StudyPath, StudyTopic } from '@/mocks/study'

export type StepState = 'done' | 'ready'

type Scores = Record<string, number>

export function stepStates(path: StudyPath, scores: Scores): StepState[] {
  return path.topics.map((topic) => {
    const done = (scores[path.id + ':' + topic] ?? 0) >= path.threshold
    return done ? 'done' : 'ready'
  })
}

export function pathProgress(path: StudyPath, scores: Scores) {
  const states = stepStates(path, scores)
  const done = states.filter((state) => state === 'done').length
  const next = states.findIndex((state) => state !== 'done')
  const started = path.topics.some((topic) => scores[path.id + ':' + topic] !== undefined)
  return {
    done,
    total: states.length,
    percent: states.length ? Math.round((done / states.length) * 100) : 0,
    states,
    next,
    started,
  }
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

export function pathStatus(progress: { percent: number; started?: boolean }): PathStatus {
  return progress.percent === 100
    ? 'completed'
    : progress.percent > 0 || progress.started
      ? 'in-progress'
      : 'not-started'
}
