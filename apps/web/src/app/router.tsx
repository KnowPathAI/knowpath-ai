import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RootLayout } from './root-layout'
import { Guard, WorkspaceGuard, LazyBoundary } from './guards'
import { PublicLayout } from '@/components/shared/public-layout'
import { ErrorPage } from '@/components/shared/common'
const scaffold = () => import('@/features/foundation/ScaffoldPage')
export const router = createBrowserRouter([
  {
    element: <LazyBoundary />,
    errorElement: <ErrorPage code={500} />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { index: true, lazy: () => import('@/features/landing/LandingPage') },
          ...['login', 'register', 'forgot-password', 'reset-password'].map((path) => ({
            path,
            lazy: () => import('@/features/foundation/AuthPage'),
          })),
          { path: 'design', lazy: () => import('@/features/foundation/DesignSystemPage') },
          { path: 'design-system', element: <Navigate to="/design" replace /> },
          {
            path: 'share/:slug',
            children: [
              { index: true, lazy: () => import('@/features/public/PublicPage') },
              { path: 'wiki/:pid', lazy: () => import('@/features/public/PublicPage') },
              { path: 'graph', lazy: () => import('@/features/public/PublicPage') },
            ],
          },
        ],
      },
      {
        path: 'app',
        element: <Guard />,
        children: [
          {
            element: <RootLayout />,
            children: [
              { index: true, element: <Navigate to="/app/w/ml/overview" replace /> },
              {
                path: 'w/:wid',
                element: <WorkspaceGuard />,
                children: [
                  { index: true, element: <Navigate to="overview" replace /> },
                  { path: 'overview', lazy: () => import('@/features/workspace/OverviewPage') },
                  { path: 'sources', lazy: () => import('@/features/sources/SourcesPage') },
                  { path: 'chat', lazy: () => import('@/features/qa/pages/QaPage') },
                  { path: 'chat/:cid', lazy: () => import('@/features/qa/pages/QaPage') },
                  { path: 'wiki', lazy: () => import('@/features/wiki/pages/WikiPage') },
                  { path: 'wiki/:pid', lazy: () => import('@/features/wiki/pages/WikiPage') },
                  { path: 'graph', lazy: () => import('@/features/graph/pages/GraphPage') },
                  { path: 'learn/quiz', lazy: () => import('@/features/learning/QuizPage') },
                  ...[
                    'learn/paths',
                    'learn/flashcards',
                    'learn/feynman',
                    'learn/memory',
                    'learn/progress',
                    'studio',
                    'settings/members',
                    'settings/sharing',
                    'settings/integrations',
                  ].map((path) => ({ path, lazy: scaffold })),
                ],
              },
              { path: 'notifications', lazy: scaffold },
              ...['profile', 'preferences', 'security', 'account', 'ai'].map((path) => ({
                path: `settings/${path}`,
                lazy: scaffold,
              })),
            ],
          },
        ],
      },
      {
        path: 'admin',
        element: <Guard admin />,
        children: [
          {
            element: <RootLayout admin />,
            children: [
              { index: true, element: <Navigate to="monitoring" replace /> },
              ...['monitoring', 'users', 'providers', 'moderation', 'reports'].map((path) => ({
                path,
                lazy: scaffold,
              })),
            ],
          },
        ],
      },
      ...([403, 404, 410, 500] as const).map((code) => ({
        path: String(code),
        element: <ErrorPage code={code} />,
      })),
      { path: '*', element: <ErrorPage /> },
    ],
  },
])
