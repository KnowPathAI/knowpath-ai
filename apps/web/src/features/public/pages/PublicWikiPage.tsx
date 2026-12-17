import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Ban, FileQuestion, Globe, Hourglass, ServerCrash } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Logo } from '@/components/shared/logo'
import { MarkdownReader } from '@/components/shared/markdown-reader'
import { ThemeToggle } from '@/components/shared/theme-toggle'
import { WikiTree } from '@/components/shared/wiki-tree'
import { useMockState } from '@/hooks/use-mock-state'
import { publicWikis, type PublicPage } from '@/mocks/account-generation'

function Notice({ code, title, text, icon }: { code: string; title: string; text: string; icon: typeof Ban }) {
  return (
    <ErrorState
      code={code}
      title={title}
      text={text}
      icon={<Icon icon={icon} size="lg" />}
      actions={
        <>
          <Button asChild>
            <Link to="/welcome">Go to KnowPath</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/login">Sign in</Link>
          </Button>
        </>
      }
    />
  )
}

function Article({ page }: { page: PublicPage }) {
  return (
    <MarkdownReader key={page.id}>
      <h1>{page.title}</h1>
      {page.blocks.map((block, index) => {
        if (block.type === 'h2') return <h2 key={index}>{block.text}</h2>
        if (block.type === 'ul')
          return (
            <ul key={index}>
              {block.items?.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )
        return <p key={index}>{block.text}</p>
      })}
    </MarkdownReader>
  )
}

// Guests are not signed in. The slug decides what they see: 200 content, 403 (moderation), 410 (turned off) or 404.
export function PublicWikiPage() {
  const { slug = '' } = useParams()
  const { state, retry } = useMockState(900)
  const wiki = publicWikis[slug]
  const [activeId, setActiveId] = useState<string>()

  if (state !== 'loading') {
    if (!wiki) {
      return (
        <Notice
          code="404"
          title="This link does not work"
          text="The wiki may have been removed or the link is mistyped."
          icon={FileQuestion}
        />
      )
    }
    if (wiki.status === 'pending') {
      return (
        <Notice
          code="403"
          title="Not available yet"
          text="This wiki is waiting for a moderation check. It can be shared once the check passes."
          icon={Hourglass}
        />
      )
    }
    if (wiki.status === 'disabled') {
      return <Notice code="410" title="Sharing was turned off" text="The owner stopped sharing this wiki." icon={Ban} />
    }
  }

  const pages = wiki?.status === 'ready' ? wiki.pages : []
  const forcedEmpty = state === 'empty'
  const visiblePages = forcedEmpty ? [] : pages
  const page = visiblePages.find((item) => item.id === activeId) ?? visiblePages[0]

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Logo />
          <span className="hidden sm:block">
            <Badge tone="info" icon={Globe}>
              Public wiki
            </Badge>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="outline" asChild>
            <Link to="/login">Sign in</Link>
          </Button>
        </div>
      </header>

      {state === 'loading' && (
        <div
          role="status"
          aria-label="Loading wiki"
          className="grid flex-1 gap-6 p-6 lg:grid-cols-[256px_minmax(0,1fr)]"
        >
          <div className="grid content-start gap-3">
            <Skeleton className="h-10" />
            <Skeleton className="h-8" />
            <Skeleton className="h-8" />
            <Skeleton className="h-8" />
          </div>
          <div className="mx-auto grid w-full max-w-[720px] content-start gap-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-4" />
            <Skeleton className="h-4" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
      )}

      {state === 'error' && (
        <ErrorState
          compact
          code="500"
          title="Something went wrong"
          text="We could not load this wiki. Try again in a moment."
          icon={<Icon icon={ServerCrash} size="lg" />}
          actions={<Button onClick={retry}>Try again</Button>}
        />
      )}

      {(state === 'ready' || state === 'empty') && wiki?.status === 'ready' && (
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {visiblePages.length > 0 && (
            <>
              <div className="hidden lg:block">
                <WikiTree pages={visiblePages} activeId={page?.id} onSelect={setActiveId} />
              </div>
              <div className="border-b border-border p-4 lg:hidden">
                <Select value={page?.id} onValueChange={setActiveId}>
                  <SelectTrigger aria-label="Choose a page">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {visiblePages.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
          <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-8">
            {page ? (
              <>
                <Article page={page} />
                <footer className="mx-auto mt-12 flex max-w-[720px] flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
                  <span>
                    {wiki.title} · shared by {wiki.owner} · updated {wiki.updated} · read only
                  </span>
                  <Button variant="soft" size="sm" asChild>
                    <Link to="/register">Build your own wiki</Link>
                  </Button>
                </footer>
              </>
            ) : (
              <EmptyState
                title="Nothing to read yet"
                description="The owner has not published any pages in this wiki."
              />
            )}
          </main>
        </div>
      )}
    </div>
  )
}
