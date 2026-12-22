import { useId, useRef, useState } from 'react'
import { Field } from '@/components/ui/field'
import { Textarea } from '@/components/ui/input'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import { wikilinkAt, insertWikilink } from './wikilink'

export function WikilinkEditor({
  value,
  onChange,
  error,
  pages,
}: {
  value: string
  onChange: (value: string) => void
  error?: string
  pages: { id: string; title: string }[]
}) {
  const input = useRef<HTMLTextAreaElement>(null)
  const listId = useId()
  const [cursor, setCursor] = useState(0)
  const [selected, setSelected] = useState(0)
  const [dismissed, setDismissed] = useState(false)
  const match = wikilinkAt(value, cursor)
  const suggestions = match
    ? pages.filter((page) => page.title.toLowerCase().includes(match.query.toLowerCase())).slice(0, 6)
    : []
  const open = !!match && !dismissed
  const active = Math.min(selected, Math.max(0, suggestions.length - 1))
  const insert = (title: string) => {
    if (!match) return
    const next = insertWikilink(value, match, title)
    onChange(next.content)
    setCursor(next.cursor)
    setDismissed(true)
    requestAnimationFrame(() => {
      input.current?.focus()
      input.current?.setSelectionRange(next.cursor, next.cursor)
    })
  }
  return (
    <Field
      label="Markdown"
      htmlFor="wiki-markdown"
      hint="Type [[ to link a page. Use arrow keys, Enter to insert, Escape to close."
      error={error}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (!next) setDismissed(true)
        }}
      >
        <PopoverAnchor asChild>
          <Textarea
            id="wiki-markdown"
            ref={input}
            value={value}
            spellCheck={false}
            className="min-h-96 resize-y font-mono"
            aria-autocomplete="list"
            aria-controls={open ? listId : undefined}
            aria-activedescendant={open && suggestions.length ? `${listId}-${active}` : undefined}
            onChange={(event) => {
              onChange(event.target.value)
              setCursor(event.target.selectionStart)
              setDismissed(false)
              setSelected(0)
            }}
            onSelect={(event) => setCursor(event.currentTarget.selectionStart)}
            onKeyDown={(event) => {
              if (!open) return
              if (event.key === 'Escape') {
                event.preventDefault()
                setDismissed(true)
              }
              if (suggestions.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
                event.preventDefault()
                setSelected((active + (event.key === 'ArrowDown' ? 1 : -1) + suggestions.length) % suggestions.length)
              }
              if (event.key === 'Enter' && suggestions.length) {
                event.preventDefault()
                insert(suggestions[active].title)
              }
            }}
          />
        </PopoverAnchor>
        <PopoverContent
          align="start"
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            if (event.target === input.current) event.preventDefault()
          }}
        >
          <p className="text-xs font-medium text-muted-foreground">Link to a page</p>
          <div role="listbox" id={listId} aria-label="Wikilink suggestions" className="grid gap-1">
            {suggestions.map((page, index) => (
              <button
                key={page.id}
                id={`${listId}-${index}`}
                type="button"
                role="option"
                aria-selected={index === active}
                className="rounded-lg px-3 py-2 text-left text-sm hover:bg-rail aria-selected:bg-selected"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => insert(page.title)}
              >
                {page.title}
              </button>
            ))}
          </div>
          {!suggestions.length && (
            <p role="status" className="text-sm text-muted-foreground">
              No matching page. Keep typing to leave a missing-page link.
            </p>
          )}
        </PopoverContent>
      </Popover>
    </Field>
  )
}
