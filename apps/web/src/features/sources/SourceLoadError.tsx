import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

export function SourceLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Alert tone="danger">
      <p>{message}</p>
      <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
        Try again
      </Button>
    </Alert>
  )
}
