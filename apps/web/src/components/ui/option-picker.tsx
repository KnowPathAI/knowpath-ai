import { useEffect, useId, useRef, useState } from 'react'
import { FieldContext, useFieldControl } from '@/lib/field-context'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from 'cn'
import { Button } from './button'
import { Icon } from './icon'
import { Input } from './input'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

export type SelectOption = { value: string; label: string; description?: string; disabled?: boolean }
export type OptionPickerProps = {
  label: string
  options: SelectOption[]
  value: string[]
  onChange: (value: string[]) => void
  multiple?: boolean
  placeholder?: string
  loading?: boolean
  error?: string
  disabled?: boolean
}

export function OptionPicker({
  label,
  options,
  value,
  onChange,
  multiple = false,
  placeholder = 'Choose…',
  loading = false,
  error,
  disabled = false,
}: OptionPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const control = useFieldControl({})
  const listId = useId()
  const input = useRef<HTMLInputElement>(null)
  const filtered = options.filter((item) =>
    `${item.label} ${item.description ?? ''}`.toLowerCase().includes(query.toLowerCase()),
  )
  const enabled = loading || error ? [] : filtered.filter((item) => !item.disabled)
  const chosen = options.filter((item) => value.includes(item.value))
  const current = enabled[Math.min(active, Math.max(enabled.length - 1, 0))]
  useEffect(() => {
    if (open && current)
      document.getElementById(`${listId}-${options.indexOf(current)}`)?.scrollIntoView?.({ block: 'nearest' })
  }, [open, current, listId, options])
  const choose = (item: SelectOption) => {
    onChange(
      multiple
        ? value.includes(item.value)
          ? value.filter((v) => v !== item.value)
          : [...value, item.value]
        : [item.value],
    )
    if (!multiple) setOpen(false)
  }
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setQuery('')
        setActive(0)
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          aria-label={label}
          {...control}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="w-full min-w-0 justify-between"
        >
          <span className="truncate">
            {chosen.length ? (multiple ? `${chosen.length} selected` : chosen[0].label) : placeholder}
          </span>
          <Icon icon={ChevronsUpDown} />
        </Button>
      </PopoverTrigger>
      <FieldContext.Provider value={undefined}>
        <PopoverContent
          aria-label={`Choose ${label}`}
          align="start"
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            input.current?.focus()
          }}
          className="w-[var(--radix-popover-trigger-width)]"
        >
          <Input
            ref={input}
            role="combobox"
            aria-label={`Search ${label}`}
            autoComplete="off"
            aria-autocomplete="list"
            aria-controls={listId}
            aria-expanded={open}
            aria-activedescendant={current ? `${listId}-${options.indexOf(current)}` : undefined}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
            onKeyDown={(event) => {
              if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
                event.preventDefault()
                const next =
                  event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? enabled.length - 1
                      : active + (event.key === 'ArrowDown' ? 1 : -1)
                setActive(Math.max(0, Math.min(enabled.length - 1, next)))
              }
              if (event.key === 'Enter') {
                event.preventDefault()
                if (current) choose(current)
              }
            }}
          />
          {loading ? (
            <p role="status" className="p-2 text-muted-foreground">
              Loading options…
            </p>
          ) : error ? (
            <p role="alert" className="p-2 text-danger">
              {error}
            </p>
          ) : null}
          <div
            id={listId}
            role="listbox"
            aria-label={label}
            aria-multiselectable={multiple || undefined}
            className="max-h-60 overflow-y-auto"
          >
            {!loading &&
              !error &&
              filtered.map((item) => (
                <button
                  type="button"
                  tabIndex={-1}
                  disabled={item.disabled}
                  key={item.value}
                  id={`${listId}-${options.indexOf(item)}`}
                  role="option"
                  aria-selected={value.includes(item.value)}
                  aria-disabled={item.disabled || undefined}
                  onPointerMove={() => {
                    const index = enabled.indexOf(item)
                    if (index >= 0) setActive(index)
                  }}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    if (!item.disabled) choose(item)
                  }}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left',
                    current === item && 'bg-rail',
                    item.disabled && 'cursor-not-allowed opacity-50',
                  )}
                >
                  <span className="min-w-0 flex-1 break-words">
                    {item.label}
                    {item.description && (
                      <span className="block text-xs text-muted-foreground">{item.description}</span>
                    )}
                  </span>
                  {value.includes(item.value) && <Icon icon={Check} />}
                </button>
              ))}
            {!loading && !error && filtered.length === 0 && (
              <p role="status" className="p-2 text-muted-foreground">
                No options found.
              </p>
            )}
          </div>
        </PopoverContent>
      </FieldContext.Provider>
    </Popover>
  )
}
