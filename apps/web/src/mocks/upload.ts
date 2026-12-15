import type { QueryClient } from '@tanstack/react-query'
import { workspaceKey, type WorkspaceData } from './service'
const timers = new Set<ReturnType<typeof setTimeout>>()
// The workspace shell owns this simulation, so changing feature routes does not strand a source.
export function simulateUpload(client: QueryClient, wid: string, id: string, shouldFail: boolean) {
  for (const [delay, status] of [
    [650, 'PARSING'],
    [1900, shouldFail ? 'FAILED' : 'INDEXED'],
  ] as const) {
    const timer = setTimeout(() => {
      timers.delete(timer)
      client.setQueryData<WorkspaceData>(workspaceKey(wid), (old) =>
        old ? { ...old, sources: old.sources.map((s) => (s.id === id ? { ...s, status } : s)) } : old,
      )
    }, delay)
    timers.add(timer)
  }
}
export function cancelUploads(client: QueryClient) {
  timers.forEach(clearTimeout)
  timers.clear()
  client.setQueriesData<WorkspaceData>({ queryKey: ['workspace'] }, (old) =>
    old
      ? {
          ...old,
          sources: old.sources.map((s) =>
            s.status === 'PENDING' || s.status === 'PARSING' ? { ...s, status: 'FAILED' } : s,
          ),
        }
      : old,
  )
}
