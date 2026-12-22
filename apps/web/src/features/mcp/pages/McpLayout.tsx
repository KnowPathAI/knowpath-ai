import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { mcpConnectors, type McpConnector } from '@/mocks/qa-admin'
import type { McpContext } from '../mcp-context'

// Keeps the connectors in one place so the list and the detail page show the same tokens.
export function McpLayout() {
  const [connectors, setConnectors] = useState<McpConnector[]>(mcpConnectors)
  const context: McpContext = { connectors, setConnectors }
  return <Outlet context={context} />
}
