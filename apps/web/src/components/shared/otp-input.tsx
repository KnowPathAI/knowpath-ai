import { useEffect, useLayoutEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react'
import { cn } from 'cn'

// One box per digit. Fills left to right; paste, backspace and arrow keys work like a single field.
export function OtpInput({
  value,
  onChange,
  length = 6,
  invalid = false,
  disabled = false,
  autoFocus = false,
  label = 'Verification code',
}: {
  value: string
  onChange: (value: string) => void
  length?: number
  invalid?: boolean
  disabled?: boolean
  autoFocus?: boolean
  label?: string
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([])
  const pending = useRef<number | null>(null)
  const focusAt = (index: number) => refs.current[Math.max(0, Math.min(length - 1, index))]?.focus()
  // Move focus after the new value is rendered, so the onFocus guard never reads a stale value.
  const focusLater = (index: number) => {
    pending.current = index
  }
  useLayoutEffect(() => {
    if (pending.current === null) return
    focusAt(pending.current)
    pending.current = null
  })

  // Focus the first box once when the field appears (e.g. when a step swaps the form out).
  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus()
  }, [autoFocus])

  const change = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1)
    if (!digit) {
      // Cut, Delete or an IME can empty the box without a Backspace key event.
      if (raw === '' && value[index]) onChange(value.slice(0, index) + value.slice(index + 1))
      return
    }
    onChange(value.slice(0, index) + digit + value.slice(index + 1))
    focusLater(index + 1)
  }

  const keyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      event.preventDefault()
      if (value[index]) onChange(value.slice(0, index) + value.slice(index + 1))
      else if (index > 0) {
        onChange(value.slice(0, index - 1) + value.slice(index))
        focusLater(index - 1)
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusAt(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusAt(Math.min(index + 1, value.length))
    }
  }

  const paste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault()
    const digits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!digits) return
    onChange(digits)
    focusLater(digits.length)
  }

  return (
    <div role="group" aria-label={label} className="flex gap-2 sm:gap-3">
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node
          }}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={2}
          disabled={disabled}
          value={value[index] ?? ''}
          aria-label={`Digit ${index + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          onChange={(event) => change(index, event.target.value)}
          onKeyDown={(event) => keyDown(index, event)}
          onPaste={paste}
          onFocus={(event) => {
            if (index > value.length) focusAt(value.length)
            else event.target.select()
          }}
          className={cn(
            'h-12 w-0 min-w-0 flex-1 rounded-lg border border-border bg-background text-center text-xl font-semibold outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20 disabled:opacity-50 aria-invalid:border-danger',
            value[index] && 'bg-primary-soft',
          )}
        />
      ))}
    </div>
  )
}
