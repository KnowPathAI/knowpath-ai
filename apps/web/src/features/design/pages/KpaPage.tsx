import { Blocks, Database } from 'lucide-react'
import { Callout } from '@/components/shared/callout'
import { MarkdownReader } from '@/components/shared/markdown-reader'
import { WikiLink } from '@/components/shared/wiki-link'
import { ApiKeyRow } from '@/components/shared/api-key-row'
import { CatalogCard } from '@/components/shared/catalog-card'
import { CitationChip } from '@/components/shared/citation-chip'
import { GraphCanvas } from '@/components/shared/graph-canvas'
import { Logo } from '@/components/shared/logo'
import { SidePanel } from '@/components/shared/side-panel'
import { StatusBadge } from '@/components/shared/status-badge'
import { WikiTree } from '@/components/shared/wiki-tree'
import { wikiPages } from '@/mocks/kb'
import { Block, DocPage } from './Block'

export function KpaPage() {
  return (
    <DocPage
      title="KPA components"
      description="Built for the knowledge-base product: wiki, citations, sources, catalog."
    >
      <Block title="Logo">
        <Logo />
      </Block>
      <Block title="Citation chip and status badge">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            Answer text <CitationChip n={3} /> <CitationChip n={7} active />
          </span>
          <StatusBadge status="ready" />
          <StatusBadge status="parsing" />
          <StatusBadge status="pending" />
          <StatusBadge status="failed" />
        </div>
      </Block>
      <Block title="Markdown reader, wiki link, callout">
        <div className="rounded-2xl border border-border p-6">
          <MarkdownReader>
            <h2>Overfitting</h2>
            <p>
              A model that memorizes training data. See <WikiLink>[[Regularization]]</WikiLink> and{' '}
              <WikiLink missing>[[Missing page]]</WikiLink>.
            </p>
            <Callout>Use the test set only once.</Callout>
          </MarkdownReader>
        </div>
      </Block>
      <Block title="Graph canvas (placeholder)">
        <div className="h-64 overflow-hidden rounded-xl border border-border">
          <GraphCanvas nodes={[]} edges={[]} />
        </div>
      </Block>
      <Block title="Wiki tree">
        <div className="h-72 w-64 overflow-hidden rounded-xl border border-border">
          <WikiTree pages={wikiPages} activeId="overfitting" onSelect={() => {}} />
        </div>
      </Block>
      <Block title="Side panel">
        <div className="flex h-56 justify-end overflow-hidden rounded-xl border border-border">
          <SidePanel title="Source [1]" onClose={() => {}}>
            <p className="text-sm font-medium">textbook-ch4.pdf</p>
            <p className="text-xs text-muted-foreground">Page 12</p>
          </SidePanel>
        </div>
      </Block>
      <Block title="Catalog card">
        <div className="grid gap-4 lg:grid-cols-2">
          <CatalogCard
            icon={Blocks}
            kind="entity"
            name="Web search"
            description="Let answers pull in fresh pages from the web."
          />
          <CatalogCard
            icon={Database}
            kind="source"
            name="Zotero sync"
            description="Sync papers from a Zotero library."
            installed
          />
        </div>
      </Block>
      <Block title="API key row">
        <div className="grid max-w-2xl gap-3">
          <ApiKeyRow value="kpa_live_9f3a7c1d2b5e48a0b6d4c8e1f7a2b390" label="study-bot" />
        </div>
      </Block>
    </DocPage>
  )
}
