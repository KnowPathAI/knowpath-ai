import type { RouteObject } from 'react-router-dom'
import { GraphPage } from './pages/GraphPage'

export const graphRoutes: RouteObject[] = [{ path: 'graph', element: <GraphPage /> }]
