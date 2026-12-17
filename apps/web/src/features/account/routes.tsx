import type { RouteObject } from 'react-router-dom'
import { AccountPage } from './pages/AccountPage'
import { CreateWorkspacePage } from './pages/CreateWorkspacePage'
import { WorkspaceMembersPage } from './pages/WorkspaceMembersPage'

export const accountRoutes: RouteObject[] = [
  { path: 'account', element: <AccountPage /> },
  { path: 'workspace', element: <WorkspaceMembersPage /> },
  { path: 'workspace/new', element: <CreateWorkspacePage /> },
]
