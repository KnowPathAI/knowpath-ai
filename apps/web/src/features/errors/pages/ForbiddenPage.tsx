import { ShieldX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'

export function ForbiddenPage() {
  return (
    <ErrorState
      code="403"
      title="Access denied"
      text="You do not have permission to view this page. Contact your workspace owner for access."
      icon={<Icon icon={ShieldX} size="lg" />}
      actions={
        <Button asChild>
          <Link to="/qa">Back to workspace</Link>
        </Button>
      }
    />
  )
}
