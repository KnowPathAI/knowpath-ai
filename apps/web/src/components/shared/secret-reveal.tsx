import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { CopyButton } from './copy-button'

export function SecretReveal({
  value,
  label = 'Secret',
  revealOnce = false,
}: {
  value: string
  label?: string
  revealOnce?: boolean
}) {
  const [state, setState] = useState({ value, visible: false, dismissed: false })
  // Reset before commit so returning to an earlier value cannot restore its reveal.
  if (state.value !== value) setState({ value, visible: false, dismissed: false })
  const visible = state.value === value && state.visible
  const dismissed = state.value === value && state.dismissed
  if (revealOnce && dismissed)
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
            setState({ value, visible: !visible, dismissed: visible && revealOnce })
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
