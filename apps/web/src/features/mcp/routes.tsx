import type { RouteObject } from 'react-router-dom'
import { McpConnectorPage } from './pages/McpConnectorPage'
import { McpConnectorsPage } from './pages/McpConnectorsPage'
import { McpLayout } from './pages/McpLayout'

export const mcpRoutes: RouteObject[] = [
  {
    path: 'mcp',
    element: <McpLayout />,
    children: [
      { index: true, element: <McpConnectorsPage /> },
      { path: ':id', element: <McpConnectorPage /> },
    ],
  },
]
