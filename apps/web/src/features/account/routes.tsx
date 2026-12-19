import { Navigate, type RouteObject } from 'react-router-dom'
import { AccountPage } from './pages/AccountPage'
import { CreateWorkspacePage } from './pages/CreateWorkspacePage'
import { WorkspaceSettingsPage } from './pages/WorkspaceSettingsPage'

export const accountRoutes: RouteObject[] = [
  { path: 'account', element: <AccountPage /> },
  { path: 'workspace', element: <Navigate to="/workspace/settings/general" replace /> },
  { path: 'workspace/settings/general', element: <WorkspaceSettingsPage tab="general" /> },
  { path: 'workspace/settings/members', element: <WorkspaceSettingsPage tab="members" /> },
  { path: 'workspace/new', element: <CreateWorkspacePage /> },
]
