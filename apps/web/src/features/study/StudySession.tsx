import { createContext, useContext, useState, type ReactNode } from 'react'
import { studyFlashcards, studyMemory, type MemoryEntry, type StudyTopic } from '@/mocks/study'

export type StudyActivity = {
  id: string
  topic: StudyTopic
  label: string
  result: string
  time: string
  score?: number
}

type Session = {
  path: string
  choosePath: (id: string) => void
  scores: Record<string, number>
  recordScore: (key: string, score: number) => void
  reviewed: string[]
  review: (id: string, rating: string) => void
  history: StudyActivity[]
  memory: MemoryEntry[]
  setMemory: (entries: MemoryEntry[]) => void
}

const Context = createContext<Session | null>(null)

export function StudySession({ children }: { children: ReactNode }) {
  const [path, choosePath] = useState('generalization')
  const [scores, setScores] = useState<Record<string, number>>({})
  const [reviewed, setReviewed] = useState<string[]>([])
  const [memory, setMemory] = useState(studyMemory)
  const [history, setHistory] = useState<StudyActivity[]>([])
  const addActivity = (activity: Omit<StudyActivity, 'id' | 'time'>) => {
    setHistory((previous) => [
      {
        ...activity,
        id: crypto.randomUUID(),
        time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
      },
      ...previous,
    ])
  }
  return (
    <Context.Provider
      value={{
        path,
        choosePath,
        scores,
        recordScore: (key, score) => {
          setScores((old) => ({ ...old, [key]: Math.max(old[key] ?? 0, score) }))
          addActivity({ topic: key.split(':')[1] as StudyTopic, label: 'Quiz completed', result: score + '%', score })
        },
        reviewed,
        review: (id, rating) => {
          if (rating !== 'Again') setReviewed((old) => (old.includes(id) ? old : [...old, id]))
          const card = studyFlashcards.find((item) => item.id === id)
          if (card) addActivity({ topic: card.topic, label: 'Flashcard reviewed', result: rating })
        },
        history,
        memory,
        setMemory,
      }}
    >
      {children}
    </Context.Provider>
  )
}

export function useStudy() {
  const session = useContext(Context)
  if (!session) throw new Error('StudySession is required')
  return session
}
