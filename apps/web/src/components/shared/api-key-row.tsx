import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SecretReveal } from './secret-reveal'

export function ApiKeyRow({
  value,
  label = 'API key',
  scope,
  expiresLabel,
  revealOnce = false,
  onRevoke,
}: {
  value: string
  label?: string
  scope?: string
  expiresLabel?: string
  revealOnce?: boolean
  onRevoke?: () => void
}) {
  return (
    <div className="grid min-w-0 gap-3 rounded-xl border border-border p-3">
      <SecretReveal value={value} label={label} revealOnce={revealOnce} />
      {(scope || expiresLabel || onRevoke) && (
        <div className="flex flex-wrap items-center gap-2">
          {scope && <Badge>{scope}</Badge>}
          {expiresLabel && <span className="text-xs text-muted-foreground">{expiresLabel}</span>}
          {onRevoke && (
            <Button type="button" size="sm" variant="danger" onClick={onRevoke}>
              Revoke
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
