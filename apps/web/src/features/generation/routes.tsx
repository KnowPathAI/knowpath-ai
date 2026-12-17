import { Navigate, type RouteObject } from 'react-router-dom'
import { Presentation, Video } from 'lucide-react'
import { SectionLayout } from '@/components/shared/section-layout'
import { SlidesPage } from './pages/SlidesPage'
import { VideoPage } from './pages/VideoPage'

const GROUPS = [
  {
    items: [
      { to: '/studio', label: 'Slides', icon: Presentation, end: true },
      { to: '/studio/video', label: 'Video', icon: Video },
    ],
  },
]

export const generationRoutes: RouteObject[] = [
  {
    path: 'studio',
    element: <SectionLayout title="Studio" groups={GROUPS} />,
    children: [
      { index: true, element: <SlidesPage /> },
      { path: 'video', element: <VideoPage /> },
      { path: '*', element: <Navigate to="/studio" replace /> },
    ],
  },
]
