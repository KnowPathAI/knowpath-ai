import { useState } from 'react'
import { ArrowUp, AtSign, ChevronDown, Paperclip, Plus, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { ListRow } from '@/components/ui/list-row'
import { SearchInput } from '@/components/ui/input'
import { CitationChip } from '@/components/shared/citation-chip'
import { SidePanel } from '@/components/shared/side-panel'
import { ResponsiveSidebar } from '@/components/shared/responsive-sidebar'
import { chat, chatFolders, citations } from '@/mocks/kb'

export function QaPage() {
  const [cite, setCite] = useState<number | null>(null)
  const [activeChat, setActiveChat] = useState(chatFolders[0].chats[0])
  const active = citations.find((c) => c.id === cite)
  return (
    <div className="flex h-full flex-col xl:flex-row">
      <ResponsiveSidebar title="Chats">
        <div className="flex w-64 shrink-0 flex-col gap-3 border-r border-border bg-surface p-3">
          <Button className="w-full">
            <Icon icon={Plus} /> New chat
          </Button>
          <SearchInput placeholder="Search chats" className="bg-background" />
          <div className="flex-1 space-y-4 overflow-y-auto">
            {chatFolders.map((f) => (
              <section key={f.name}>
                <p className="flex items-center gap-2 px-3 pb-1 text-xs font-medium text-muted-foreground">
                  <span className="size-2 rounded-full" style={{ background: f.color }} />
                  {f.name}
                </p>
                {f.chats.map((c) => (
                  <ListRow key={c} title={c} selected={c === activeChat} onClick={() => setActiveChat(c)} />
                ))}
              </section>
            ))}
          </div>
        </div>
      </ResponsiveSidebar>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto flex max-w-[720px] flex-col gap-6">
            {chat.map((turn, i) =>
              turn.role === 'user' ? (
                <div
                  key={i}
                  className="animate-in fade-in slide-in-from-bottom-1 max-w-[80%] self-end rounded-2xl rounded-br-md bg-primary px-4 py-3 text-primary-foreground duration-300"
                >
                  {turn.text}
                </div>
              ) : (
                <div key={i} className="animate-in fade-in flex gap-3 leading-[1.7] delay-150 duration-500">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-ink text-ink-foreground">
                    <Icon icon={Sparkles} />
                  </span>
                  <div className="min-w-0 space-y-3 break-words">
                    {turn.blocks.map((b) => (
                      <p key={b.text}>
                        {b.text}
                        {b.cites?.map((n) => (
                          <CitationChip key={n} n={n} active={n === cite} onClick={() => setCite(n)} />
                        ))}
                      </p>
                    ))}
                  </div>
                </div>
              ),
            )}
          </div>
        </div>
        <div className="mx-auto w-full max-w-[720px] px-3 pb-4 sm:px-8">
          <div className="rounded-2xl border border-border bg-background p-3 shadow-overlay transition-colors focus-within:border-primary">
            <textarea
              rows={2}
              placeholder="Ask about the documents in this workspace…"
              className="w-full resize-none bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground"
            />
            <div className="flex flex-wrap items-center gap-1">
              <Button variant="ghost" size="icon-sm" aria-label="Attach">
                <Icon icon={Paperclip} />
              </Button>
              <Button variant="ghost" size="sm">
                <Icon icon={AtSign} /> Sources
              </Button>
              <Button variant="soft" size="sm" className="ml-auto">
                Claude Sonnet 5.5 <Icon icon={ChevronDown} />
              </Button>
              <Button size="icon-sm" aria-label="Send">
                <Icon icon={ArrowUp} />
              </Button>
            </div>
          </div>
        </div>
      </div>
      {active && (
        <SidePanel title={`Source [${active.id}]`} onClose={() => setCite(null)}>
          <p className="mt-1 text-sm font-medium">{active.source}</p>
          <p className="text-xs text-muted-foreground">Page {active.page}</p>
          <blockquote className="mt-4 rounded-lg border-l-[3px] border-primary bg-primary-soft/50 px-3 py-2 text-sm leading-relaxed">
            {active.quote}
          </blockquote>
        </SidePanel>
      )}
    </div>
  )
}
