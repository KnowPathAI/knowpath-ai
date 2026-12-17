import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RootLayout } from './root-layout'
import { accountRoutes } from '@/features/account/routes'
import { adminRoutes } from '@/features/admin/routes'
import { authRoutes } from '@/features/auth/routes'
import { designRoutes } from '@/features/design/routes'
import { generationRoutes } from '@/features/generation/routes'
import { graphRoutes } from '@/features/graph/routes'
import { mcpRoutes } from '@/features/mcp/routes'
import { publicRoutes } from '@/features/public/routes'
import { qaRoutes } from '@/features/qa/routes'
import { sourcesRoutes } from '@/features/sources/routes'
import { studyRoutes } from '@/features/study/routes'
import { wikiRoutes } from '@/features/wiki/routes'
import { SettingsPage } from '@/features/settings/pages/SettingsPage'
import { LandingPage } from '@/features/landing/pages/LandingPage'
import { PromptsPage } from '@/features/prompts/pages/PromptsPage'
import { PromptEditorPage } from '@/features/prompts/pages/PromptEditorPage'
import { ModelsPage } from '@/features/models/pages/ModelsPage'
import { StoreLayout } from '@/features/store/StoreLayout'
import { CatalogPage } from '@/features/store/pages/CatalogPage'
import { PluginEditorPage } from '@/features/store/pages/PluginEditorPage'
import { WorkspaceHomePage } from '@/features/home/pages/WorkspaceHomePage'
import { NotFoundPage } from '@/features/errors/pages/NotFoundPage'
import { errorRoutes } from '@/features/errors/routes'

// Each feature owns its routes in features/<domain>/routes.tsx. Add a route there, not here.
export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/qa" replace /> },
  { path: '/welcome', element: <LandingPage /> },
  ...authRoutes,
  ...publicRoutes,
  ...errorRoutes,
  {
    element: <RootLayout />,
    children: [
      ...qaRoutes,
      ...mcpRoutes,
      ...adminRoutes,
      ...wikiRoutes,
      ...graphRoutes,
      ...sourcesRoutes,
      ...studyRoutes,
      ...generationRoutes,
      ...accountRoutes,
      ...designRoutes,
      // No owner yet: prompts, models, store, home, settings.
      { path: 'prompts', element: <PromptsPage /> },
      { path: 'prompts/new', element: <PromptEditorPage /> },
      { path: 'models', element: <ModelsPage /> },
      { path: 'home', element: <WorkspaceHomePage /> },
      {
        path: 'store',
        element: <StoreLayout />,
        children: [
          { index: true, element: <Navigate to="plugins" replace /> },
          { path: 'plugins', element: <CatalogPage variant="plugins" /> },
          { path: 'mcps', element: <CatalogPage variant="mcps" /> },
          { path: 'skills', element: <CatalogPage variant="skills" /> },
        ],
      },
      { path: 'store/plugins/new', element: <PluginEditorPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
