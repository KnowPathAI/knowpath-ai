import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'

export function ApiKeyRow({ value, label, onRevoke }: { value: string; label?: string; onRevoke?: () => void }) {
  const [show, setShow] = useState(false)
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-2">
      <span className="min-w-0 flex-1 truncate font-mono text-sm">
        {show ? value : '•'.repeat(32)} {label && <span className="text-muted-foreground">({label})</span>}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={show ? 'Hide key' : 'Show key'}
        onClick={() => setShow((s) => !s)}
      >
        <Icon icon={show ? EyeOff : Eye} />
      </Button>
      <Button size="sm" className="bg-danger text-white hover:bg-danger/90" onClick={onRevoke}>
        Revoke
      </Button>
    </div>
  )
}
