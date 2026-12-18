import { SearchX } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { ErrorState } from '@/components/shared/error-state'

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <ErrorState
      code="404"
      title="Page not found"
      text="The link may be broken or the page was moved. Check the address or head back to your workspace."
      icon={<Icon icon={SearchX} size="lg" />}
      actions={
        <>
          <Button variant="primary" asChild>
            <Link to="/qa">Back to workspace</Link>
          </Button>
          <Button variant="outline" onClick={() => navigate(-1)}>
            Go back
          </Button>
        </>
      }
    />
  )
}
