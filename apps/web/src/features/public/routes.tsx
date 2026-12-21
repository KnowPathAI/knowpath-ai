import type { RouteObject } from 'react-router-dom'
import { PublicWikiPage } from './pages/PublicWikiPage'

// Outside the app shell: guests are not signed in.
export const publicRoutes: RouteObject[] = [{ path: '/public/:slug', element: <PublicWikiPage /> }]
