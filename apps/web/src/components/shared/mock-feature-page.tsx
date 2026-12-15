import { type ReactNode } from 'react'
import { useT, type TextKey } from '@/i18n'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from './page-header'
import { InlineAlert } from './inline-alert'
export function MockFeaturePage({ title, children }: { title: TextKey; children?: ReactNode }) {
  const t = useT()
  return (
    <div className="page">
      <PageHeader
        title={t(title)}
        description={t('scaffoldNote')}
        actions={<Badge variant="outline">{t('scaffold')}</Badge>}
      />
      <InlineAlert>{t('planned')}</InlineAlert>
      {children}
    </div>
  )
}
