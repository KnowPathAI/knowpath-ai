import { LoaderCircle } from 'lucide-react'
import { useT } from '@/i18n'
import { Skeleton } from '@/components/ui/skeleton'
export function LoadingState() {
  const t = useT()
  return (
    <div role="status" className="stack p-8">
      <span className="row muted">
        <LoaderCircle className="animate-spin" size={18} />
        {t('loading')}
      </span>
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  )
}
