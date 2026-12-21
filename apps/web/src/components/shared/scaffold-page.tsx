import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/shared/page-header'

export type ScaffoldScreen = { name: string; note: string }

// Empty page that tells the owner what to build here. Replace the whole body when you start.
export function ScaffoldPage({
  title,
  description,
  screens,
  uses,
  doc,
}: {
  title: string
  description: string
  screens: ScaffoldScreen[]
  uses: string[]
  doc: string
}) {
  return (
    <div className="mx-auto grid max-w-[900px] grid-cols-1 gap-8 p-4 sm:p-8">
      <PageHeader title={title} description={description} />
      <section className="rounded-2xl border border-dashed border-border p-6">
        <h2 className="text-sm font-semibold">Screens to build here</h2>
        <ol className="mt-3 grid gap-3">
          {screens.map((s, i) => (
            <li key={s.name} className="flex gap-3 text-sm">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-rail text-xs font-medium text-muted-foreground">
                {i + 1}
              </span>
              <span className="min-w-0 break-words">
                <span className="font-medium">{s.name}</span>
                <span className="text-muted-foreground"> — {s.note}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
      <section className="grid gap-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground">Build with:</span>
          {uses.map((u) => (
            <Badge key={u}>{u}</Badge>
          ))}
        </div>
        <p className="text-muted-foreground">
          Each screen needs loading (Skeleton), empty (EmptyState) and error (Alert or ErrorState) states. Write the
          user flow in <span className="font-mono text-xs break-words">{doc}</span>.
        </p>
      </section>
    </div>
  )
}
