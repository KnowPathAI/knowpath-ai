import { Navigate, type RouteObject } from 'react-router-dom'
import { StudySession } from './StudySession'
import { StudyShell } from './StudyShell'
import { PathLayout } from './PathLayout'
import { LearnPage } from './LearnPage'
import { HomePage } from './pages/HomePage'
import { PathsPage } from './pages/PathsPage'
import { PathCreatePage } from './pages/PathCreatePage'

export const studyRoutes: RouteObject[] = [
  {
    path: 'study',
    element: (
      <StudySession>
        <StudyShell />
      </StudySession>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: 'paths', element: <PathsPage /> },
      { path: 'paths/new', element: <PathCreatePage /> },
      {
        path: 'paths/:pathId',
        element: <PathLayout />,
        children: [
          { index: true, element: <Navigate to="learn" replace /> },
          { path: 'learn', element: <LearnPage /> },
        ],
      },
      { path: '*', element: <Navigate to="/study" replace /> },
    ],
  },
]
