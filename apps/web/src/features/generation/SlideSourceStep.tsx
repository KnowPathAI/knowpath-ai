import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Sparkles } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Icon } from '@/components/ui/icon'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { ResourcePicker } from '@/components/shared/resource-picker'
import { useMockState } from '@/hooks/use-mock-state'
import { wikiSourcePages } from '@/mocks/account-generation'

const MAX_PAGES = 6

export type DeckOptions = { pageIds: string[]; slideCount: number; language: string }

export function SlideSourceStep({ onGenerate }: { onGenerate: (options: DeckOptions) => void }) {
  const { state, retry } = useMockState()
  const [pageIds, setPageIds] = useState<string[]>(['overfitting', 'regularization', 'dropout'])
  const [slideCount, setSlideCount] = useState('8')
  const [language, setLanguage] = useState('en')

  return (
    <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-8 p-4 sm:p-8">
      <PageHeader title="Slide deck" description="Turn wiki pages into a cited slide deck with speaker notes." />

      {state === 'empty' ? (
        <EmptyState
          title="No wiki pages to build from"
          description="Upload a source and let the wiki build first. Then come back to create a deck."
          action={
            <Button asChild>
              <Link to="/sources">
                <Icon icon={FileText} /> Go to Sources
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section aria-labelledby="pick-pages" className="grid min-w-0 gap-3">
            <div>
              <h2 id="pick-pages" className="text-lg font-semibold">
                1. Choose wiki pages
              </h2>
              <p className="text-sm text-muted-foreground">
                Pick up to {MAX_PAGES} pages. The deck follows their order.
              </p>
            </div>
            <ResourcePicker
              label="Wiki pages"
              resources={wikiSourcePages}
              selectedIds={pageIds}
              onSelectionChange={setPageIds}
              maxSelected={MAX_PAGES}
              loading={state === 'loading'}
              error={state === 'error' ? 'Wiki pages could not be loaded.' : undefined}
            />
            {state === 'error' && (
              <div>
                <Button variant="outline" size="sm" onClick={retry}>
                  Try again
                </Button>
              </div>
            )}
          </section>

          <section aria-labelledby="deck-options" className="grid content-start gap-4">
            <h2 id="deck-options" className="text-lg font-semibold">
              2. Deck options
            </h2>
            <Card className="grid gap-4 hover:shadow-none">
              {state === 'loading' ? (
                <>
                  <Skeleton className="h-16" />
                  <Skeleton className="h-16" />
                </>
              ) : (
                <>
                  <Field label="Number of slides" hint="Decks have 8 to 20 slides.">
                    <Select value={slideCount} onValueChange={setSlideCount}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['8', '12', '16', '20'].map((count) => (
                          <SelectItem key={count} value={count}>
                            {count} slides
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Language">
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="vi">Tiếng Việt</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Alert tone="info">Every slide gets speaker notes and at least one citation.</Alert>
                </>
              )}
            </Card>
            <Button
              size="lg"
              disabled={state !== 'ready' || pageIds.length === 0}
              onClick={() => onGenerate({ pageIds, slideCount: Number(slideCount), language })}
            >
              <Icon icon={Sparkles} /> Generate deck
            </Button>
            {state === 'ready' && pageIds.length === 0 && (
              <p className="text-xs text-muted-foreground">Select at least one page to continue.</p>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
