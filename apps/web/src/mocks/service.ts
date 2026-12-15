import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import fixtures from './fixtures.json'
import { assertWrite, useDemo } from '@/stores/demo'
export type LocalText = { en: string; vi: string }
export type Source = Omit<(typeof fixtures.sources)[number], 'status'> & {
  status: 'PENDING' | 'PARSING' | 'INDEXED' | 'FAILED'
}
export type WikiPage = (typeof fixtures.wiki)[number]
export type Workspace = (typeof fixtures.workspaces)[number]
export type Message = { id: string; question: string; answer: LocalText; sourceIds: string[] }
export interface WorkspaceData {
  sources: Source[]
  wiki: WikiPage[]
  messages: Message[]
}
export type Scenario = 'normal' | 'empty' | 'error'
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 280))
export const workspaceKey = (wid: string) => ['workspace', wid] as const
export async function readWorkspace(wid: string, scenario: Scenario = 'normal'): Promise<WorkspaceData> {
  await wait()
  if (scenario === 'error') throw new Error('fixture-error')
  return scenario === 'empty'
    ? { sources: [], wiki: [], messages: [] }
    : structuredClone({
        sources: fixtures.sources.filter((s) => s.wid === wid) as Source[],
        wiki: fixtures.wiki.filter((p) => p.wid === wid),
        messages: [],
      })
}
export function useWorkspace(wid: string) {
  return useQuery({
    queryKey: workspaceKey(wid),
    queryFn: () => readWorkspace(wid),
    staleTime: Infinity,
  })
}
export function useWorkspaceMutation(wid: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (update: (data: WorkspaceData) => WorkspaceData) => {
      assertWrite()
      const version = useDemo.getState().resetVersion
      await wait()
      if (version !== useDemo.getState().resetVersion) throw new Error('session-reset')
      assertWrite()
      const previous = client.getQueryData<WorkspaceData>(workspaceKey(wid))
      if (!previous) throw new Error('missing-workspace')
      return update(structuredClone(previous))
    },
    onSuccess: (data) => client.setQueryData(workspaceKey(wid), data),
  })
}
export function useWorkspaces() {
  return useQuery({
    queryKey: ['workspaces'],
    queryFn: async () => {
      await wait()
      return structuredClone(fixtures.workspaces)
    },
    staleTime: Infinity,
  })
}
export { fixtures }
