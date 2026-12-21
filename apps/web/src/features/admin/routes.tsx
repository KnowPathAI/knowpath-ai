import { Navigate, type RouteObject } from 'react-router-dom'
import { Activity, KeyRound, ScrollText, Server, Users } from 'lucide-react'
import { SectionLayout } from '@/components/shared/section-layout'
import { ActivityLogPage } from './pages/ActivityLogPage'
import { ByokPage } from './pages/ByokPage'
import { MonitoringPage } from './pages/MonitoringPage'
import { ProvidersPage } from './pages/ProvidersPage'
import { UsersPage } from './pages/UsersPage'

const GROUPS = [
  {
    items: [
      { to: '/admin', label: 'Models and quota', icon: Server, end: true },
      { to: '/admin/users', label: 'Users', icon: Users },
      { to: '/admin/monitoring', label: 'Monitoring', icon: Activity },
      { to: '/admin/activity', label: 'Activity log', icon: ScrollText },
      { to: '/admin/byok', label: 'Your API key', icon: KeyRound },
    ],
  },
]

export const adminRoutes: RouteObject[] = [
  {
    path: 'admin',
    element: <SectionLayout title="Admin" groups={GROUPS} />,
    children: [
      { index: true, element: <ProvidersPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'monitoring', element: <MonitoringPage /> },
      { path: 'activity', element: <ActivityLogPage /> },
      { path: 'byok', element: <ByokPage /> },
      { path: '*', element: <Navigate to="/admin" replace /> },
    ],
  },
]
