import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Plus } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/input'
import { ListRow } from '@/components/ui/list-row'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { ResponsiveSidebar } from '@/components/shared/responsive-sidebar'
import { useDemoState } from '@/lib/demo-state'
import {
  comparisonAnswer,
  qaChatFolders,
  qaDocuments,
  seedTurns,
  suggestedQuestions,
  workspaceDocumentCount,
  type QaChatFolder,
  type QaTurn,
} from '@/mocks/qa-admin'
import { AnswerView, AssistantAvatar } from '../components/answer-view'
import { DocumentPanel } from '../components/document-panel'
import { ReportDialog } from '../components/report-dialog'
import { SaveWikiDialog } from '../components/save-wiki-dialog'

const ANSWER_DELAY_MS = 900
// Any question that contains one of these words fails, so the error state can be tried by hand.
const FAILS = /\b(error|lỗi)\b/i

let nextId = 100

export function QaPage() {
  const { state: demo, clear } = useDemoState()
  const [folders, setFolders] = useState<QaChatFolder[]>(qaChatFolders)
  const [activeId, setActiveId] = useState('c1')
  const [turnsByChat, setTurnsByChat] = useState<Record<string, QaTurn[]>>({ c1: seedTurns })
  const [chatQuery, setChatQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [pendingChat, setPendingChat] = useState<string>()
  const [cite, setCite] = useState<{ turnId: string; n: number }>()
  const [saving, setSaving] = useState<string>()
  const [reporting, setReporting] = useState<string>()
  const [notes, setNotes] = useState<Record<string, string>>({})
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const turns = turnsByChat[activeId] ?? []
  const asking = pendingChat === activeId
  const append = (chatId: string, turn: QaTurn) =>
    setTurnsByChat((all) => ({ ...all, [chatId]: [...(all[chatId] ?? []), turn] }))

  const ask = (chatId: string, question: string, fail: boolean) => {
    setPendingChat(chatId)
    timer.current = setTimeout(() => {
      setPendingChat(undefined)
      append(
        chatId,
        fail
          ? { id: `t${nextId++}`, role: 'assistant', status: 'error', question }
          : { id: `t${nextId++}`, role: 'assistant', status: 'done', answer: comparisonAnswer },
      )
    }, ANSWER_DELAY_MS)
  }

  const send = (question = draft) => {
    const text = question.trim()
    if (!text || pendingChat) return
    append(activeId, { id: `t${nextId++}`, role: 'user', text })
    setDraft('')
    setCite(undefined)
    ask(activeId, text, FAILS.test(text))
  }

  const retry = (turnId: string, question: string) => {
    setTurnsByChat((all) => ({ ...all, [activeId]: (all[activeId] ?? []).filter((t) => t.id !== turnId) }))
    ask(activeId, question, false)
  }

  const newChat = () => {
    const id = `c${nextId++}`
    setFolders((all) => {
      const [first, ...rest] = all
      return [{ ...first, chats: [{ id, title: 'New chat' }, ...first.chats] }, ...rest]
    })
    setActiveId(id)
    setCite(undefined)
  }

  const activeTurn = turns.find((t) => t.id === cite?.turnId)
  const citation =
    activeTurn?.role === 'assistant' && activeTurn.status === 'done'
      ? activeTurn.answer.citations.find((c) => c.n === cite?.n)
      : undefined
  const citedDoc = qaDocuments.find((d) => d.id === citation?.docId)
  const query = chatQuery.trim().toLowerCase()
  const savingTurn = turns.find((t) => t.id === saving)
  const savingTitle = (() => {
    const index = turns.findIndex((t) => t.id === saving)
    const before = turns[index - 1]
    return before?.role === 'user' ? before.text : 'Saved answer'
  })()

  return (
    <div className="flex h-full flex-col xl:flex-row">
      <ResponsiveSidebar title="Chats">
        <div className="flex w-64 shrink-0 flex-col gap-3 border-r border-border bg-surface p-3">
          <Button className="w-full" onClick={newChat}>
            <Icon icon={Plus} /> New chat
          </Button>
          <SearchInput
            placeholder="Search chats"
            aria-label="Search chats"
            value={chatQuery}
            onChange={(event) => setChatQuery(event.target.value)}
            className="bg-background"
          />
          <div className="flex-1 space-y-4 overflow-y-auto">
            {folders.map((folder) => {
              const chats = folder.chats.filter((c) => c.title.toLowerCase().includes(query))
              if (chats.length === 0) return null
              return (
                <section key={folder.name}>
                  <p className="flex items-center gap-2 px-3 pb-1 text-xs font-medium text-muted-foreground">
                    <span className="size-2 rounded-full" style={{ background: folder.color }} />
                    {folder.name}
                  </p>
                  {chats.map((chat) => (
                    <ListRow
                      key={chat.id}
                      title={chat.title}
                      selected={chat.id === activeId}
                      onClick={() => {
                        setActiveId(chat.id)
                        setCite(undefined)
                      }}
                    />
                  ))}
                </section>
              )
            })}
          </div>
        </div>
      </ResponsiveSidebar>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto flex max-w-[720px] flex-col gap-6">
            {demo === 'loading' ? (
              <div role="status" aria-label="Loading chat" className="grid gap-6">
                <Skeleton className="h-12 w-2/3 self-end justify-self-end" />
                <div className="flex gap-3">
                  <Skeleton className="size-8 shrink-0" />
                  <div className="grid flex-1 gap-2">
                    <Skeleton className="h-4" />
                    <Skeleton className="h-4" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
              </div>
            ) : demo === 'error' ? (
              <Alert tone="danger" title="Could not load this chat">
                The conversation could not be loaded. Check your connection and try again.
                <Button variant="outline" size="sm" className="mt-2 block" onClick={clear}>
                  Try again
                </Button>
              </Alert>
            ) : demo === 'empty' || (turns.length === 0 && !asking) ? (
              <EmptyState
                title="Ask your first question"
                description={`Answers are written from the ${workspaceDocumentCount} documents in your workspace, and every claim links to the passage it came from.`}
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    {suggestedQuestions.map((q) => (
                      <Button key={q} variant="outline" size="sm" onClick={() => setDraft(q)}>
                        {q}
                      </Button>
                    ))}
                  </div>
                }
              />
            ) : (
              <>
                {turns.map((turn) => {
                  if (turn.role === 'user')
                    return (
                      <div
                        key={turn.id}
                        className="animate-in fade-in slide-in-from-bottom-1 max-w-[80%] self-end rounded-2xl rounded-br-md bg-primary px-4 py-3 text-primary-foreground duration-300"
                      >
                        {turn.text}
                      </div>
                    )
                  if (turn.status === 'error')
                    return (
                      <div key={turn.id} className="flex gap-3">
                        <AssistantAvatar />
                        <Alert tone="danger" title="The answer could not be written" className="flex-1">
                          The AI service did not respond in time. Your question was not lost.
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-2 block"
                            onClick={() => retry(turn.id, turn.question)}
                          >
                            Try again
                          </Button>
                        </Alert>
                      </div>
                    )
                  return (
                    <AnswerView
                      key={turn.id}
                      answer={turn.answer}
                      activeCite={cite?.turnId === turn.id ? cite.n : undefined}
                      note={notes[turn.id]}
                      onCite={(n) => setCite({ turnId: turn.id, n })}
                      onSave={() => setSaving(turn.id)}
                      onReport={() => setReporting(turn.id)}
                    />
                  )
                })}
                {asking && (
                  <div role="status" aria-label="Writing the answer" className="flex gap-3">
                    <AssistantAvatar />
                    <div className="grid flex-1 gap-2 pt-1">
                      <p className="text-sm text-muted-foreground">Searching your documents…</p>
                      <Skeleton className="h-4" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        <div className="mx-auto w-full max-w-[720px] px-3 pb-4 sm:px-8">
          <div className="rounded-2xl border border-border bg-background p-3 shadow-overlay transition-colors focus-within:border-primary">
            <textarea
              rows={2}
              aria-label="Your question"
              placeholder="Ask about the documents in this workspace…"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  send()
                }
              }}
              className="w-full resize-none bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground"
            />
            <div className="flex flex-wrap items-center gap-1">
              <p className="px-1 text-xs text-muted-foreground">
                Searching all {workspaceDocumentCount} documents in this workspace
              </p>
              <Button
                size="icon-sm"
                className="ml-auto"
                aria-label="Send"
                disabled={!draft.trim() || !!pendingChat}
                onClick={() => send()}
              >
                <Icon icon={ArrowUp} />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {citation && citedDoc && (
        <DocumentPanel doc={citedDoc} chunkId={citation.chunkId} n={citation.n} onClose={() => setCite(undefined)} />
      )}
      {saving && savingTurn && (
        <SaveWikiDialog
          key={saving}
          open
          defaultTitle={savingTitle}
          onOpenChange={(open) => !open && setSaving(undefined)}
          onSave={(title, folder) => {
            setNotes((all) => ({ ...all, [saving]: `Saved “${title}” in ${folder}.` }))
            setSaving(undefined)
          }}
        />
      )}
      {reporting && (
        <ReportDialog
          key={reporting}
          open
          onOpenChange={(open) => !open && setReporting(undefined)}
          onSubmit={(kind) => {
            setNotes((all) => ({
              ...all,
              [reporting]:
                kind === 'answer' ? 'Thanks, the answer was reported.' : 'Thanks, the citation was reported.',
            }))
            setReporting(undefined)
          }}
        />
      )}
    </div>
  )
}
