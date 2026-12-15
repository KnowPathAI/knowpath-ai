import { AlertCircle } from 'lucide-react'
import { useT } from '@/i18n'
import { Button } from '@/components/ui/button'
export function ErrorState({ retry }: { retry?: () => void }) {
  const t = useT()
  return (
    <div role="alert" className="panel stack items-start">
      <AlertCircle className="text-destructive" />
      <h2>{t('error')}</h2>
      <p className="muted">{t('errorBody')}</p>
      {retry && <Button onClick={retry}>{t('retry')}</Button>}
    </div>
  )
}
