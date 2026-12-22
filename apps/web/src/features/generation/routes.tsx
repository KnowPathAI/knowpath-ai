import { Navigate, type RouteObject } from 'react-router-dom'
import { SlidesPage } from './pages/SlidesPage'
import { VideoPage } from './pages/VideoPage'
import { StudioShell } from './StudioShell'

export const generationRoutes: RouteObject[] = [
  {
    path: 'studio',
    element: <StudioShell />,
    children: [
      { index: true, element: <SlidesPage /> },
      { path: 'video', element: <VideoPage /> },
      { path: '*', element: <Navigate to="/studio" replace /> },
    ],
  },
]
