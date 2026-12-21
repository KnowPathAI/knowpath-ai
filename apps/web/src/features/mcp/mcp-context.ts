import type { Dispatch, SetStateAction } from 'react'
import { useOutletContext } from 'react-router-dom'
import type { McpConnector } from '@/mocks/qa-admin'

export type McpContext = { connectors: McpConnector[]; setConnectors: Dispatch<SetStateAction<McpConnector[]>> }

export const useMcp = () => useOutletContext<McpContext>()
