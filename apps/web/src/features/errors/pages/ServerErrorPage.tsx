import { ServerCrash } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'

export function ServerErrorPage() {
  return (
    <ErrorState
      code="500"
      title="Something went wrong"
      text="We could not load this page. Please try again in a moment."
      icon={<Icon icon={ServerCrash} size="lg" />}
      actions={
        <>
          <Button onClick={() => window.location.reload()}>Try again</Button>
          <Button variant="outline" asChild>
            <Link to="/qa">Back to workspace</Link>
          </Button>
        </>
      }
    />
  )
}
