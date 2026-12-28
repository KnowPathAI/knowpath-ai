import { SourceLayout } from './SourceLayout'
import { Navigate, type RouteObject } from 'react-router-dom'
import { FileUp, Files, Search } from 'lucide-react'
import { SectionLayout } from '@/components/shared/section-layout'
import { SourceLibraryPage } from './pages/SourceLibraryPage'
import { SourceSearchPage } from './pages/SourceSearchPage'
import { SourceUploadPage } from './pages/SourceUploadPage'

const GROUPS = [
  {
    items: [
      { to: '/sources', label: 'Library', icon: Files, end: true },
      { to: '/sources/upload', label: 'Upload', icon: FileUp },
      { to: '/sources/search', label: 'Search', icon: Search },
    ],
  },
]

export const sourcesRoutes: RouteObject[] = [
  {
    path: 'sources',
    element: (
      <SourceLayout>
        <SectionLayout title="Sources" groups={GROUPS} />
      </SourceLayout>
    ),
    children: [
      { index: true, element: <SourceLibraryPage /> },
      { path: 'upload', element: <SourceUploadPage /> },
      { path: 'search', element: <SourceSearchPage /> },
      { path: '*', element: <Navigate to="/sources" replace /> },
    ],
  },
]
