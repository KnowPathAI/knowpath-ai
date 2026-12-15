import { type ReactNode } from 'react'
import { Inbox } from 'lucide-react'
import { useT } from '@/i18n'
export function EmptyState({ action }: { action?: ReactNode }) {
  const t = useT()
  return (
    <div className="panel flex flex-col items-center gap-4 py-14 text-center">
      <Inbox size={32} className="text-primary" />
      <h2>{t('empty')}</h2>
      <p className="muted">{t('emptyBody')}</p>
      {action}
    </div>
  )
}
