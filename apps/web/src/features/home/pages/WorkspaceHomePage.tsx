import { Lightbulb, Mic, Paperclip, Plus } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Icon } from '@/components/ui/icon'
import { Logo } from '@/components/shared/logo'

const AGENTS = [
  { name: 'Study Coach', text: 'An expert in revision plans and quizzes, built from your sources.' },
  { name: 'Citation Checker', text: 'A careful reviewer that verifies every claim against the exact passage.' },
]

export function WorkspaceHomePage() {
  return (
    <div className="mx-auto flex h-full max-w-[720px] flex-col px-6 py-10">
      <div className="flex flex-1 flex-col items-center justify-center gap-10">
        <Logo className="scale-150" />
        <div className="w-full">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold">Your AI agents</h2>
            <p className="flex gap-4 text-sm font-medium text-primary">
              <a href="#edit">Edit</a>
              <span className="w-px bg-border" />
              <a href="#all">View all (28)</a>
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {AGENTS.map((a) => (
              <button
                key={a.name}
                type="button"
                className="flex gap-3 rounded-xl p-2 text-left outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <Avatar name={a.name} size="lg" />
                <span>
                  <span className="block font-semibold">{a.name}</span>
                  <span className="line-clamp-2 text-xs text-muted-foreground">{a.text}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="rounded-2xl bg-rail p-3">
        <textarea
          rows={2}
          placeholder='Press "/" to focus input'
          className="w-full resize-none bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground"
        />
        <div className="flex gap-1 text-muted-foreground">
          {[Plus, Paperclip, Mic, Lightbulb].map((I, i) => (
            <button
              key={i}
              type="button"
              aria-label="Tool"
              className="rounded-lg p-2 outline-none hover:bg-selected focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <Icon icon={I} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
