import { FileText } from 'lucide-react'
import { useT } from '@/i18n'
import { Button } from '@/components/ui/button'
import type { Source } from '@/mocks/service'
export function CitationChip({ source, onClick }: { source: Source; onClick: () => void }) {
  const t = useT()
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onClick}
      className="!min-h-9 max-w-full whitespace-normal text-left text-primary"
    >
      <FileText size={14} />
      <span className="truncate">{source.name}</span>
      <span className="shrink-0">
        · {t('page')} {source.passage.page}
      </span>
    </Button>
  )
}
