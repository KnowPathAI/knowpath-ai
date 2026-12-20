import { Navigate, type RouteObject } from 'react-router-dom'
import { BarChart3, Brain, FileQuestion, Layers, Map, MessageSquareQuote } from 'lucide-react'
import { StudySession } from './StudySession'
import { SectionLayout } from '@/components/shared/section-layout'
import { FeynmanPage } from './pages/FeynmanPage'
import { FlashcardsPage } from './pages/FlashcardsPage'
import { MemoryPage } from './pages/MemoryPage'
import { ProgressPage } from './pages/ProgressPage'
import { QuizPage } from './pages/QuizPage'
import { RoadmapPage } from './pages/RoadmapPage'

const GROUPS = [
  {
    items: [
      { to: '/study', label: 'Progress', icon: BarChart3, end: true },
      { to: '/study/roadmap', label: 'Roadmap', icon: Map },
      { to: '/study/quiz', label: 'Quiz', icon: FileQuestion },
      { to: '/study/flashcards', label: 'Flashcards', icon: Layers },
      { to: '/study/feynman', label: 'Feynman', icon: MessageSquareQuote },
      { to: '/study/memory', label: 'Memory', icon: Brain },
    ],
  },
]

export const studyRoutes: RouteObject[] = [
  {
    path: 'study',
    element: (
      <StudySession>
        <SectionLayout title="Study space" groups={GROUPS} />
      </StudySession>
    ),
    children: [
      { index: true, element: <ProgressPage /> },
      { path: 'roadmap', element: <RoadmapPage /> },
      { path: 'quiz', element: <QuizPage /> },
      { path: 'flashcards', element: <FlashcardsPage /> },
      { path: 'feynman', element: <FeynmanPage /> },
      { path: 'memory', element: <MemoryPage /> },
      { path: '*', element: <Navigate to="/study" replace /> },
    ],
  },
]
