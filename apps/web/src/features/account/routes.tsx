import type { RouteObject } from 'react-router-dom'
import { AccountPage } from './pages/AccountPage'
import { CreateWorkspacePage } from './pages/CreateWorkspacePage'
import { WorkspaceSettingsPreview } from './pages/WorkspaceSettingsPreview'
import { WorkspaceMembersPage } from './pages/WorkspaceMembersPage'

export const accountRoutes: RouteObject[] = [
  { path: 'account', element: <AccountPage /> },
  { path: 'workspace', element: <WorkspaceMembersPage /> },
  { path: 'workspace/settings/general', element: <WorkspaceSettingsPreview tab="general" /> },
  { path: 'workspace/settings/members', element: <WorkspaceSettingsPreview tab="members" /> },
  { path: 'workspace/new', element: <CreateWorkspacePage /> },
]
