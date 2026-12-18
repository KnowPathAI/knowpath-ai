import { Navigate, type RouteObject } from 'react-router-dom'
import { Presentation, Video } from 'lucide-react'
import { SectionLayout } from '@/components/shared/section-layout'
import { SlidesPage } from './pages/SlidesPage'
import { VideoPage } from './pages/VideoPage'
import {
  SlidesGenerating,
  StudioShell,
  SlidesReview,
  SlidesStart,
  VideoGenerating,
  VideoReady,
  VideoStart,
} from './preview/StudioPreview'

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
    path: 'studio-preview',
    element: <StudioShell />,
    children: [
      { index: true, element: <Navigate to="slides" replace /> },
      { path: 'slides', element: <SlidesStart /> },
      { path: 'slides/generating', element: <SlidesGenerating /> },
      { path: 'slides/review', element: <SlidesReview /> },
      { path: 'video', element: <VideoStart /> },
      { path: 'video/generating', element: <VideoGenerating /> },
      { path: 'video/ready', element: <VideoReady /> },
    ],
  },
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
