import { createContext, useContext, useState, type ReactNode } from 'react'
import {
  studyActivitySeed,
  studyPaths,
  studySeedScores,
  type StudyActivity,
  type StudyPath,
  type StudyTopic,
} from '@/mocks/study'

export type StudyMode = 'cards' | 'quiz' | 'explain'

// A deck, quiz or Feynman exercise the learner generated from a source.
export type CustomItem = { id: string; pathId: string; kind: StudyMode; topic: StudyTopic; name: string; count: number }

export type Explanation = { at: number; score: number; total: number; text: string }

type Session = {
  paths: StudyPath[]
  addPath: (path: StudyPath) => void
  // Best quiz score per `${pathId}:${topic}`.
  scores: Record<string, number>
  recordScore: (key: string, score: number) => void
  // Flashcards the learner has viewed in this session.
  reviewed: string[]
  review: (id: string, rating: string) => void
  restart: (ids: string[]) => void
  activity: StudyActivity[]
  log: (entry: Omit<StudyActivity, 'id' | 'at'>) => void
  items: CustomItem[]
  addItem: (item: CustomItem) => void
  // Past Feynman attempts per `${pathId}:${topic}`, newest first.
  explanations: Record<string, Explanation[]>
  addExplanation: (key: string, entry: Explanation) => void
}

const Context = createContext<Session | null>(null)

export function StudySession({ children }: { children: ReactNode }) {
  const [custom, setCustom] = useState<StudyPath[]>([])
  const [scores, setScores] = useState<Record<string, number>>(studySeedScores)
  const [reviewed, setReviewed] = useState<string[]>([])
  const [activity, setActivity] = useState<StudyActivity[]>(studyActivitySeed)
  const [items, setItems] = useState<CustomItem[]>([])
  const [explanations, setExplanations] = useState<Record<string, Explanation[]>>({})
  return (
    <Context.Provider
      value={{
        paths: [...studyPaths, ...custom],
        addPath: (next) => setCustom((old) => [...old, next]),
        scores,
        recordScore: (key, score) => setScores((old) => ({ ...old, [key]: Math.max(old[key] ?? 0, score) })),
        reviewed,
        review: (id) => setReviewed((old) => (old.includes(id) ? old : [...old, id])),
        restart: (ids) => setReviewed((old) => old.filter((id) => !ids.includes(id))),
        activity,
        log: (entry) => setActivity((old) => [{ ...entry, id: `a-${Date.now()}`, at: Date.now() }, ...old]),
        items,
        addItem: (item) => setItems((old) => [...old, item]),
        explanations,
        addExplanation: (key, entry) => setExplanations((old) => ({ ...old, [key]: [entry, ...(old[key] ?? [])] })),
      }}
    >
      {children}
    </Context.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStudy() {
  const session = useContext(Context)
  if (!session) throw new Error('StudySession is required')
  return session
}
