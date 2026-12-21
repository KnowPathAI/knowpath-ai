import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { BrandLogo } from '@/components/shared/brand-logo'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { RangeTabs } from '@/components/shared/range-tabs'
import { useDemoState } from '@/lib/demo-state'
import type { McpConnector } from '@/mocks/qa-admin'
import { useMcp } from '../mcp-context'

function ConnectorRow({ connector }: { connector: McpConnector }) {
  const count = connector.tokens.length
  return (
    <li className="min-w-0">
      <Link
        to={`/mcp/${connector.id}`}
        className="flex min-w-0 items-center gap-3 rounded-xl p-3 outline-none transition-colors hover:bg-rail focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <BrandLogo name={connector.name} {...connector.logo} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{connector.name}</span>
          <span className="block truncate text-sm text-muted-foreground">{connector.subtitle}</span>
        </span>
        {count > 0 && <Badge tone="success">{count === 1 ? '1 token' : `${count} tokens`}</Badge>}
        <Icon icon={ChevronRight} className="text-muted-foreground" />
      </Link>
    </li>
  )
}

function Group({ title, items }: { title: string; items: McpConnector[] }) {
  if (items.length === 0) return null
  return (
    <section aria-label={title} className="grid min-w-0 grid-cols-1 gap-1">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="grid grid-cols-1 gap-1 divide-y divide-border">
        {items.map((connector) => (
          <ConnectorRow key={connector.id} connector={connector} />
        ))}
      </ul>
    </section>
  )
}

export function McpConnectorsPage() {
  const { state: demo, clear } = useDemoState()
  const { connectors } = useMcp()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')

  const q = query.trim().toLowerCase()
  const visible = connectors.filter(
    (c) => `${c.name} ${c.subtitle}`.toLowerCase().includes(q) && (filter === 'All' || c.tokens.length > 0),
  )
  const connected = visible.filter((c) => c.tokens.length > 0)
  const available = visible.filter((c) => c.tokens.length === 0)

  return (
    <div className="mx-auto grid max-w-[900px] grid-cols-1 gap-6 p-4 sm:p-8">
      <PageHeader title="MCP" description="Connect AI tools to read and write your workspace." />
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          aria-label="Search MCP clients"
          placeholder="Search"
          value={query}
          disabled={demo === 'loading'}
          onChange={(event) => setQuery(event.target.value)}
          className="min-w-48 flex-1"
        />
        <RangeTabs value={filter} onChange={setFilter} options={['All', 'Connected']} />
      </div>
      {demo === 'loading' ? (
        <div role="status" aria-label="Loading clients" className="grid gap-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : demo === 'error' ? (
        <Alert tone="danger" title="Could not load MCP clients">
          The list is not available right now.
          <Button variant="outline" size="sm" className="mt-2 block" onClick={clear}>
            Try again
          </Button>
        </Alert>
      ) : demo === 'empty' || visible.length === 0 ? (
        <EmptyState
          title={demo === 'empty' ? 'No MCP clients yet' : 'No clients match'}
          description={
            demo === 'empty'
              ? 'Add a client to let an AI tool use this workspace.'
              : 'Try another search or show all clients.'
          }
        />
      ) : (
        <>
          <Group title="Connected" items={connected} />
          <Group title="Available" items={available} />
        </>
      )}
    </div>
  )
}
