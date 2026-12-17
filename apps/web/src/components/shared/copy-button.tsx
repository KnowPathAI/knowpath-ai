import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'

export function CopyButton({
  value,
  label = 'Copy',
  disabled = false,
}: {
  value: string
  label?: string
  disabled?: boolean
}) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(value)
      setState('copied')
    } catch {
      setState('failed')
    }
    timer.current = setTimeout(() => setState('idle'), 2500)
  }
  return (
    <span className="inline-flex max-w-full flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => {
          void copy()
        }}
        aria-label={label}
        className="max-w-full"
      >
        <Icon icon={state === 'copied' ? Check : Copy} />
        <span className="truncate">{state === 'copied' ? 'Copied' : label}</span>
      </Button>
      <span role="status" className={state === 'failed' ? 'text-xs text-danger' : 'sr-only'}>
        {state === 'failed'
          ? 'Copy failed. Please copy the text manually.'
          : state === 'copied'
            ? 'Copied to clipboard.'
            : ''}
      </span>
    </span>
  )
}
