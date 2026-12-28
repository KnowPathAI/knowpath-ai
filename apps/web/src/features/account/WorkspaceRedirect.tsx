import { Navigate, useLocation } from 'react-router-dom'

// Keeps the query string (e.g. ?state=error) across the redirect from /workspace.
export function WorkspaceRedirect() {
  const { search } = useLocation()
  return <Navigate to={`/workspace/settings/general${search}`} replace />
}
