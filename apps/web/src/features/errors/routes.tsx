import type { RouteObject } from 'react-router-dom'
import { ForbiddenPage } from './pages/ForbiddenPage'
import { ServerErrorPage } from './pages/ServerErrorPage'

export const errorRoutes: RouteObject[] = [
  { path: '/403', element: <ForbiddenPage /> },
  { path: '/500', element: <ServerErrorPage /> },
]
