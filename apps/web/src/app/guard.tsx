import { Outlet } from 'react-router-dom'
import { ErrorPage } from '@/components/shared/common'
import { RoleSwitcher } from '@/components/shared/preferences'
import { useDemo } from '@/stores/demo'
export function Guard({ admin = false }: { admin?: boolean }) {
  const role = useDemo((s) => s.role)
  if (role === (admin ? 'Admin' : 'Learner')) return <Outlet />
  // Keep the reviewer control available, without mounting private search or workspace content.
  return (
    <>
      <div className="row justify-end border-b p-4">
        <RoleSwitcher />
      </div>
      <ErrorPage code={403} />
    </>
  )
}
