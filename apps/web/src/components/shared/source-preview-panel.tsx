import { X } from 'lucide-react'
import { useT } from '@/i18n'
import { useDemo } from '@/stores/demo'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { Source } from '@/mocks/service'
import { InlineAlert } from './inline-alert'
export function SourcePreviewPanel({ source, onClose }: { source: Source; onClose: () => void }) {
  const t = useT(),
    locale = useDemo((s) => s.locale)
  return (
    <aside className="panel stack self-start" aria-label={t('preview')}>
      <div className="flex items-center justify-between gap-3">
        <Badge variant="outline">{t('preview')}</Badge>
        <Button variant="ghost" size="icon" aria-label={t('close')} onClick={onClose}>
          <X />
        </Button>
      </div>
      <h2 className="break-words !text-xl">{source.name}</h2>
      <p className="muted text-xs">{t('excerpt')}</p>
      <div className="rounded-lg border bg-background p-6">
        <p className="eyebrow mb-4">
          {t('page')} {source.passage.page}
        </p>
        <blockquote className="border-l-2 border-primary pl-4 leading-7">{source.passage.text[locale]}</blockquote>
      </div>
      <InlineAlert>{t('sample')}</InlineAlert>
    </aside>
  )
}
