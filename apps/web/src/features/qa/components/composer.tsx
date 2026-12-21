import { useState } from 'react'
import {
  ArrowLeft,
  ArrowUp,
  Bot,
  Clock,
  FileText,
  Library,
  Lightbulb,
  Mic,
  PenLine,
  Plus,
  Paperclip,
  SlidersHorizontal,
  Upload,
  type LucideIcon,
} from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Switch } from '@/components/ui/switch'
import { composerAgents, composerPrompts, workspaceDocumentCount } from '@/mocks/qa-admin'

export type ComposerOptions = { knowledgeBase: boolean; thinking: boolean; background: boolean; agent?: string }

type MenuItem = { id: 'agents' | 'prompts' | 'output' | 'upload' | 'audio' | 'editor'; label: string; icon: LucideIcon }
const MENU: MenuItem[] = [
  { id: 'agents', label: 'AI Agents', icon: Bot },
  { id: 'prompts', label: 'Prompt Library', icon: Library },
  { id: 'output', label: 'Output Settings', icon: SlidersHorizontal },
  { id: 'upload', label: 'Upload Files', icon: Upload },
  { id: 'audio', label: 'Send Audio', icon: Mic },
  { id: 'editor', label: 'Open Editor', icon: PenLine },
]

function ToggleChip({
  label,
  icon,
  pressed,
  onChange,
}: {
  label: string
  icon: LucideIcon
  pressed: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={label}
      title={label}
      onClick={() => onChange(!pressed)}
      className={cn(
        'inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40',
        pressed ? 'bg-primary-soft text-primary' : 'text-muted-foreground hover:bg-rail',
      )}
    >
      <Icon icon={icon} />
      {pressed && label === 'Knowledge base' && <span>Search KB</span>}
    </button>
  )
}

function SlashMenu({
  options,
  onOptions,
  onDraft,
  onNote,
  onClose,
}: {
  options: ComposerOptions
  onOptions: (next: ComposerOptions) => void
  onDraft: (text: string) => void
  onNote: (text: string) => void
  onClose: () => void
}) {
  const [view, setView] = useState<'main' | 'agents' | 'prompts'>('main')
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const match = (text: string) => text.toLowerCase().includes(q)

  const pick = (item: MenuItem) => {
    if (item.id === 'agents' || item.id === 'prompts') {
      setView(item.id)
      setQuery('')
      return
    }
    onNote(`${item.label} is not available in this mock.`)
    onClose()
  }

  const row = (key: string, label: string, icon: LucideIcon, onClick: () => void) => (
    <button
      key={key}
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40"
    >
      <Icon icon={icon} className="text-muted-foreground" />
      {label}
    </button>
  )

  return (
    <div className="grid gap-2">
      <SearchInput
        aria-label="Search agents, prompts, chats"
        placeholder="Search agents, prompts, chats…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="h-9 border border-primary bg-background"
        autoFocus
      />
      {view !== 'main' && (
        <button
          type="button"
          onClick={() => setView('main')}
          className="flex items-center gap-2 px-2 py-1 text-xs font-medium text-muted-foreground outline-none hover:text-foreground"
        >
          <Icon icon={ArrowLeft} /> {view === 'agents' ? 'AI Agents' : 'Prompt Library'}
        </button>
      )}
      <div className="grid">
        {view === 'main' &&
          MENU.filter((m) => match(m.label)).map((item) => row(item.id, item.label, item.icon, () => pick(item)))}
        {view === 'agents' &&
          composerAgents.filter(match).map((name) =>
            row(name, name, Bot, () => {
              onOptions({ ...options, agent: name })
              onClose()
            }),
          )}
        {view === 'prompts' &&
          composerPrompts.filter(match).map((text) =>
            row(text, text.replace(/: $/, ''), FileText, () => {
              onDraft(text)
              onClose()
            }),
          )}
      </div>
      {view === 'main' && (
        <div className="grid gap-1 border-t border-border pt-2">
          {(
            [
              ['knowledgeBase', 'Knowledge Base'],
              ['thinking', 'Thinking Mode'],
              ['background', 'Background Mode'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm">
              {label}
              <Switch
                aria-label={label}
                checked={options[key]}
                onCheckedChange={(value) => onOptions({ ...options, [key]: value })}
                className="h-6 w-11"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

export function Composer({
  value,
  onChange,
  onSend,
  busy,
  options,
  onOptions,
  note,
  onNote,
}: {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  busy: boolean
  options: ComposerOptions
  onOptions: (next: ComposerOptions) => void
  note?: string
  onNote: (text: string | undefined) => void
}) {
  const [menu, setMenu] = useState(false)
  const tokens = Math.ceil(value.trim().length / 4)
  return (
    <div className="rounded-2xl border border-border bg-background p-3 shadow-overlay transition-colors focus-within:border-primary">
      <textarea
        rows={2}
        aria-label="Your question"
        placeholder='Ask about your documents, or press "/" for options…'
        value={value}
        onChange={(event) => {
          if (event.target.value === '/') {
            onChange('')
            setMenu(true)
          } else onChange(event.target.value)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            onSend()
          }
        }}
        className="w-full resize-none bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground"
      />
      <div className="flex flex-wrap items-center gap-1">
        <Popover open={menu} onOpenChange={setMenu}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="More options">
              <Icon icon={Plus} />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" side="top" className="w-72 gap-0 rounded-2xl p-2" aria-label="Options menu">
            {menu && (
              <SlashMenu
                options={options}
                onOptions={onOptions}
                onDraft={onChange}
                onNote={onNote}
                onClose={() => setMenu(false)}
              />
            )}
          </PopoverContent>
        </Popover>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Attach file"
          onClick={() => onNote('Attaching files is not available in this mock.')}
        >
          <Icon icon={Paperclip} />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voice input"
          onClick={() => onNote('Voice input is not available in this mock.')}
        >
          <Icon icon={Mic} />
        </Button>
        <ToggleChip
          label="Knowledge base"
          icon={Library}
          pressed={options.knowledgeBase}
          onChange={(knowledgeBase) => onOptions({ ...options, knowledgeBase })}
        />
        <ToggleChip
          label="Thinking mode"
          icon={Lightbulb}
          pressed={options.thinking}
          onChange={(thinking) => onOptions({ ...options, thinking })}
        />
        <ToggleChip
          label="Background mode"
          icon={Clock}
          pressed={options.background}
          onChange={(background) => onOptions({ ...options, background })}
        />
        {options.agent && (
          <button
            type="button"
            onClick={() => onOptions({ ...options, agent: undefined })}
            aria-label={`Remove agent ${options.agent}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rail px-2 text-xs font-medium outline-none hover:bg-selected focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <Icon icon={Bot} /> {options.agent} ×
          </button>
        )}
        <span className="ml-auto px-1 text-xs text-muted-foreground">~{tokens} token</span>
        <Button size="icon-sm" aria-label="Send" disabled={!value.trim() || busy} onClick={onSend}>
          <Icon icon={ArrowUp} />
        </Button>
      </div>
      <p className="px-1 pt-1.5 text-xs text-muted-foreground" role={note ? 'status' : undefined}>
        {note ??
          (options.knowledgeBase
            ? `Searching all ${workspaceDocumentCount} documents in this workspace`
            : 'Knowledge base is off: answers will not cite your documents')}
      </p>
    </div>
  )
}
