import { Navigate, type RouteObject } from 'react-router-dom'
import { DesignLayout } from './DesignLayout'
import { ColorsPage } from './pages/ColorsPage'
import { DashboardPage } from './pages/DashboardPage'
import { DisplayPage } from './pages/DisplayPage'
import { FeedbackPage } from './pages/FeedbackPage'
import { GraphDocPage } from './pages/GraphDocPage'
import { InputPage } from './pages/InputPage'
import { KpaPage } from './pages/KpaPage'
import { NavigationPage } from './pages/NavigationPage'
import { PatternsPage } from './pages/PatternsPage'
import { CollectionsPage } from './pages/CollectionsPage'
import { FilesPage } from './pages/FilesPage'
import { WorkflowsPage } from './pages/WorkflowsPage'

export const designRoutes: RouteObject[] = [
  {
    path: 'design',
    element: <DesignLayout />,
    children: [
      { index: true, element: <Navigate to="colors" replace /> },
      { path: 'colors', element: <ColorsPage /> },
      { path: 'input', element: <InputPage /> },
      { path: 'navigation', element: <NavigationPage /> },
      { path: 'display', element: <DisplayPage /> },
      { path: 'feedback', element: <FeedbackPage /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'graph', element: <GraphDocPage /> },
      { path: 'kpa', element: <KpaPage /> },
      { path: 'patterns', element: <PatternsPage /> },
      { path: 'collections', element: <CollectionsPage /> },
      { path: 'files', element: <FilesPage /> },
      { path: 'workflows', element: <WorkflowsPage /> },
    ],
  },
]
