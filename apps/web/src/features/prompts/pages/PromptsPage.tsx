import { useState } from 'react'
import { NotebookText, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/input'
import { Tile } from '@/components/ui/tile'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { prompts } from '@/mocks/kb'

export function PromptsPage() {
  const [q, setQ] = useState('')
  const list = prompts.filter((p) => (p.title + p.tags.join()).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-6 p-8">
      <PageHeader
        title="Prompts"
        description="Reusable prompts with fill-in variables."
        actions={
          <Button asChild>
            <Link to="/prompts/new">
              <Icon icon={Plus} /> Add prompt
            </Link>
          </Button>
        }
      />
      <SearchInput
        placeholder="Search prompts or tags…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="max-w-md"
      />
      {list.length === 0 ? (
        <EmptyState title="No prompts found" description="Try another keyword or create a new prompt." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((p) => (
            <Card key={p.id} className="flex gap-3 hover:-translate-y-0.5">
              <Tile icon={NotebookText} kind="query" size="lg" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{p.title}</p>
                <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {p.tags.map((t) => (
                    <Badge key={t} tone="info">
                      {t}
                    </Badge>
                  ))}
                  <span className="ml-auto text-xs text-muted-foreground">{p.uses} uses</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
