import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RootLayout } from './root-layout'
import { QaPage } from '@/features/qa/pages/QaPage'
import { WikiPage } from '@/features/wiki/pages/WikiPage'
import { GraphPage } from '@/features/graph/pages/GraphPage'
import { StudyPage } from '@/features/study/pages/StudyPage'
import { AdminPage } from '@/features/admin/pages/AdminPage'
import { AccountPage } from '@/features/account/pages/AccountPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Navigate to="/qa" replace /> },
      { path: 'qa', element: <QaPage /> },
      { path: 'wiki', element: <WikiPage /> },
      { path: 'graph', element: <GraphPage /> },
      { path: 'study', element: <StudyPage /> },
      { path: 'admin', element: <AdminPage /> },
      { path: 'account', element: <AccountPage /> },
    ],
  },
])
