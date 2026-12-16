import type { RouteObject } from 'react-router-dom'
import { LintReportPage } from './pages/LintReportPage'
import { WikiEditorPage } from './pages/WikiEditorPage'
import { WikiPage } from './pages/WikiPage'
import { WikiRevisionsPage } from './pages/WikiRevisionsPage'

export const wikiRoutes: RouteObject[] = [
  { path: 'wiki', element: <WikiPage /> },
  { path: 'wiki/edit', element: <WikiEditorPage /> },
  { path: 'wiki/revisions', element: <WikiRevisionsPage /> },
  { path: 'wiki/lint', element: <LintReportPage /> },
]
