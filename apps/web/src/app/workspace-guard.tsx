import { Outlet, useParams } from 'react-router-dom'
import { ErrorPage, LoadingState } from '@/components/shared/common'
import { useWorkspaces } from '@/mocks/service'
export function WorkspaceGuard() {
  const { wid } = useParams(),
    { data, isPending } = useWorkspaces()
  if (isPending) return <LoadingState />
  return data?.some((w) => w.id === wid) ? <Outlet /> : <ErrorPage />
}
