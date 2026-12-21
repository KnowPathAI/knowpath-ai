import { useState } from 'react'
import { X } from 'lucide-react'
import { cn } from 'cn'
import { Badge } from './badge'
import { Icon } from './icon'
import { useFieldControl } from '@/lib/field-context'

export function TagInput({
  value,
  onChange,
  placeholder = 'Enter new tag',
  className,
  id,
}: {
  value: string[]
  onChange: (tags: string[]) => void
  placeholder?: string
  className?: string
  id?: string
}) {
  const control = useFieldControl({ id })
  const [draft, setDraft] = useState('')
  const add = () => {
    const t = draft.trim()
    if (t && !value.includes(t)) onChange([...value, t])
    setDraft('')
  }
  return (
    <div className={cn('grid gap-2', className)}>
      <input
        {...control}
        value={draft}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            add()
          }
        }}
        className="h-12 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20"
      />
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((t) => (
            <Badge key={t} tone="info" className="gap-1.5 pr-1.5">
              {t}
              <button
                type="button"
                aria-label={`Remove ${t}`}
                onClick={() => onChange(value.filter((x) => x !== t))}
                className="rounded-full outline-none hover:bg-primary/15"
              >
                <Icon icon={X} className="size-3.5" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
