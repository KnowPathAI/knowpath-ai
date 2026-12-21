import type { RouteObject } from 'react-router-dom'
import { AccountPage } from './pages/AccountPage'
import { WorkspaceMembersPage } from './pages/WorkspaceMembersPage'

export const accountRoutes: RouteObject[] = [
  { path: 'account', element: <AccountPage /> },
  { path: 'workspace', element: <WorkspaceMembersPage /> },
]
