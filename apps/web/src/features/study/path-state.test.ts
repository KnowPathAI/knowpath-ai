import { describe, expect, it } from 'vitest'
import { studyPaths } from '@/mocks/study'
import { pathProgress, pathStatus, stepStates } from './path-state'

describe('open learning paths', () => {
  const path = studyPaths[0]
  it('keeps every topic ready before a learner passes a quiz', () => {
    expect(stepStates(path, {})).toEqual(['ready', 'ready', 'ready'])
  })
  it('tracks completion independently of topic order', () => {
    const progress = pathProgress(path, { 'generalization:cross-validation': 80 })
    expect(progress.states).toEqual(['ready', 'ready', 'done'])
    expect(progress.percent).toBe(33)
    expect(pathStatus(progress)).toBe('in-progress')
  })
  it('distinguishes a failed attempt from an untouched path', () => {
    expect(pathStatus(pathProgress(path, {}))).toBe('not-started')
    expect(pathStatus(pathProgress(path, { 'generalization:overfitting': 0 }))).toBe('in-progress')
  })
  it('completes the path only when every topic meets its threshold', () => {
    const scores = Object.fromEntries(path.topics.map((topic) => [path.id + ':' + topic, 80]))
    expect(pathStatus(pathProgress(path, scores))).toBe('completed')
    expect(pathProgress(path, scores).next).toBe(-1)
  })
})
