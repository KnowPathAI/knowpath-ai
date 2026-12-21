import { Navigate, type RouteObject } from 'react-router-dom'
import { Activity, Server, Users } from 'lucide-react'
import { SectionLayout } from '@/components/shared/section-layout'
import { MonitoringPage } from './pages/MonitoringPage'
import { ProvidersPage } from './pages/ProvidersPage'
import { UsersPage } from './pages/UsersPage'

const GROUPS = [
  {
    items: [
      { to: '/admin', label: 'Providers and quota', icon: Server, end: true },
      { to: '/admin/users', label: 'Users', icon: Users },
      { to: '/admin/monitoring', label: 'Monitoring', icon: Activity },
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
      { path: '*', element: <Navigate to="/admin" replace /> },
    ],
  },
]
