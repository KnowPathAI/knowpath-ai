import { useState } from 'react'
import { ListChecks, Plus, Search } from 'lucide-react'
import { Blocks, Sparkles, Waypoints } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/input'
import { CatalogCard } from '@/components/shared/catalog-card'
import { mcps, plugins, skills } from '@/mocks/kb'

type Variant = 'plugins' | 'mcps' | 'skills'

const CONFIG = {
  plugins: { title: 'Plugins', add: 'Add plugin', to: '/store/plugins/new' },
  mcps: { title: 'MCPs', add: 'Add MCP', to: '/store/mcps' },
  skills: { title: 'Skills', add: 'Add skill', to: '/store/skills' },
} as const

export function CatalogPage({ variant }: { variant: Variant }) {
  const cfg = CONFIG[variant]
  const [q, setQ] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [installed, setInstalled] = useState<Set<string>>(new Set())
  const toggle = (id: string) =>
    setInstalled((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  const items =
    variant === 'plugins'
      ? plugins.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          kind: p.kind,
          icon: Blocks,
          on: p.installed,
        }))
      : variant === 'mcps'
        ? mcps.map((m) => ({
            id: m.id,
            name: m.name,
            description: m.description,
            kind: m.kind,
            icon: Waypoints,
            on: false,
          }))
        : skills.map((s) => ({
            id: s.id,
            name: s.name,
            description: s.description,
            kind: 'other' as const,
            icon: Sparkles,
            on: false,
          }))
  const list = items.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="flex flex-col gap-5 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[32px] leading-tight font-bold tracking-tight">{cfg.title}</h1>
        <div className="flex max-w-full flex-wrap items-center gap-2">
          {showSearch && (
            <SearchInput
              autoFocus
              placeholder={`Search ${cfg.title.toLowerCase()}…`}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-64 max-w-full"
            />
          )}
          <Button variant="ghost" size="icon" aria-label="Search" onClick={() => setShowSearch((s) => !s)}>
            <Icon icon={Search} size="md" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Select multiple">
            <Icon icon={ListChecks} size="md" />
          </Button>
          <Button asChild>
            <Link to={cfg.to}>
              <Icon icon={Plus} /> {cfg.add}
            </Link>
          </Button>
        </div>
      </header>
      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {list.map((i) => (
          <CatalogCard
            key={i.id}
            icon={i.icon}
            kind={i.kind}
            name={i.name}
            description={i.description}
            installed={i.on || installed.has(i.id)}
            onToggle={() => toggle(i.id)}
          />
        ))}
      </div>
    </div>
  )
}
