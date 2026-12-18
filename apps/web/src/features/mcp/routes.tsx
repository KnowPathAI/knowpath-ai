import type { RouteObject } from 'react-router-dom'
import { McpTokensPage } from './pages/McpTokensPage'

export const mcpRoutes: RouteObject[] = [{ path: 'mcp', element: <McpTokensPage /> }]
