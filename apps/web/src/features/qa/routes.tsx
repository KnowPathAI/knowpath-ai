import type { RouteObject } from 'react-router-dom'
import { QaPage } from './pages/QaPage'
import { SourcePage } from './pages/SourcePage'

export const qaRoutes: RouteObject[] = [
  { path: 'qa', element: <QaPage /> },
  { path: 'qa/source/:docId', element: <SourcePage /> },
]
