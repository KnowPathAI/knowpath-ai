import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { CopyButton } from './copy-button'

export type SecretRevealMode = { revealOnce: true; secretId: string } | { revealOnce?: false; secretId?: string }

export function SecretReveal({
  value,
  label = 'Secret',
  revealOnce,
  secretId,
}: {
  value: string
  label?: string
} & SecretRevealMode) {
  const [state, setState] = useState({ value, secretId, revealOnce, visible: false })
  const [dismissedIds, setDismissedIds] = useState<ReadonlySet<string>>(() => new Set())
  // Reset before commit so returning to an earlier value cannot restore its reveal.
  if (state.value !== value || state.secretId !== secretId || state.revealOnce !== revealOnce)
    setState({ value, secretId, revealOnce, visible: false })
  const visible =
    state.value === value && state.secretId === secretId && state.revealOnce === revealOnce && state.visible
  if (secretId !== undefined && dismissedIds.has(secretId))
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {label} is hidden. It cannot be revealed again in this view.
      </p>
    )
  return (
    <div className="grid min-w-0 gap-2">
      <p className="text-sm font-medium">{label}</p>
      <code className="block min-w-0 rounded-lg bg-rail p-3 text-sm break-all" aria-label={`${label} value`}>
        {visible ? value : '••••••••••••••••'}
      </code>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            if (visible && revealOnce) setDismissedIds((ids) => new Set([...ids, secretId]))
            setState({ value, secretId, revealOnce, visible: !visible })
          }}
        >
          {visible ? 'Hide secret' : 'Reveal secret'}
        </Button>
        {visible && <CopyButton value={value} label={`Copy ${label.toLowerCase()}`} />}
      </div>
      {revealOnce && (
        <p className="text-xs text-muted-foreground">
          Copy this value before hiding it. It will not be shown again here.
        </p>
      )}
    </div>
  )
}
