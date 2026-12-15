import { Link, useParams } from 'react-router-dom'
import { useState } from 'react'
import { Files, BookOpen, Network, ArrowUpRight, ArrowRight, MessageSquare } from 'lucide-react'
import { PageHeader, SectionHeader, EmptyState, ErrorState, LoadingState } from '@/components/shared/common'
import { Choice } from '@/components/shared/preferences'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useT } from '@/i18n'
import { useDemo } from '@/stores/demo'
import { useWorkspace, useWorkspaces, fixtures, type Scenario } from '@/mocks/service'
export function Component() {
  const t = useT(),
    locale = useDemo((s) => s.locale),
    { wid = 'ml' } = useParams(),
    { data, isPending, isError, refetch } = useWorkspace(wid),
    { data: workspaces } = useWorkspaces()
  const [scenario, setScenario] = useState<Scenario>('normal')
  const workspace = workspaces?.find((w) => w.id === wid)
  const base = `/app/w/${wid}`
  return (
    <div className="page">
      <PageHeader
        title={t('welcome')}
        description={t('overviewBody')}
        actions={
          <Choice
            label={t('scenario')}
            value={scenario}
            onChange={setScenario}
            options={(['normal', 'empty', 'error'] as const).map((value) => ({
              value,
              label: t(value === 'normal' ? 'normal' : value === 'empty' ? 'emptyLabel' : 'errorLabel'),
            }))}
          />
        }
      />
      {isPending ? (
        <LoadingState />
      ) : isError || scenario === 'error' ? (
        <ErrorState
          retry={() => {
            setScenario('normal')
            void refetch()
          }}
        />
      ) : scenario === 'empty' ? (
        <EmptyState
          action={
            <Button asChild>
              <Link to={`${base}/sources`}>{t('upload')}</Link>
            </Button>
          }
        />
      ) : (
        <>
          <section className="panel relative overflow-hidden !bg-accent/30 !p-8">
            <div className="relative z-10 max-w-xl">
              <p className="eyebrow">
                {t('workspace')} / {workspace?.name[locale]}
              </p>
              <h2 className="mt-5 !text-3xl md:!text-4xl">{t('closing')}</h2>
              <p className="muted mt-4 max-w-lg">
                {workspace?.description[locale]} · {t('session')}
              </p>
              <Button className="mt-6" asChild>
                <Link to={`${base}/chat`}>
                  {t('continue')}
                  <ArrowRight size={16} />
                </Link>
              </Button>
            </div>
            <Network
              className="pointer-events-none absolute -right-6 bottom-0 size-64 rotate-12 text-primary/10"
              strokeWidth={0.6}
            />
          </section>
          <section className="grid gap-4 sm:grid-cols-3">
            {[
              {
                key: 'sourceCount' as const,
                value: data.sources.length,
                icon: Files,
                path: 'sources',
              },
              { key: 'pageCount' as const, value: data.wiki.length, icon: BookOpen, path: 'wiki' },
              {
                key: 'conceptCount' as const,
                value: fixtures.edges.filter((e) => e.wid === wid).length,
                icon: Network,
                path: 'graph',
              },
            ].map((m) => (
              <Link className="panel hover-lift" to={`${base}/${m.path}`} key={m.key}>
                <div className="row justify-between">
                  <m.icon size={20} className="text-primary" />
                  <ArrowUpRight size={16} className="muted" />
                </div>
                <p className="metric mt-6">{Intl.NumberFormat(locale).format(m.value)}</p>
                <p className="muted mt-1 text-sm">{t(m.key)}</p>
              </Link>
            ))}
          </section>
          <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <div className="stack">
              <SectionHeader title={t('recent')} action={<Badge variant="outline">{t('sample')}</Badge>} />
              <div className="overflow-hidden rounded-xl border bg-card">
                {data.wiki.map((p, i) => (
                  <Link
                    key={p.id}
                    to={`${base}/wiki/${p.id}`}
                    className="flex items-center justify-between gap-4 border-b px-6 py-5 last:border-b-0 hover:bg-muted/40"
                  >
                    <div className="row !flex-nowrap">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
                        <BookOpen size={18} />
                      </span>
                      <div>
                        <p className="font-medium">{p.title[locale]}</p>
                        <p className="muted text-xs">
                          {t('wiki')} · {t('sample')}
                        </p>
                      </div>
                    </div>
                    <span className="muted tabular-nums text-xs">0{i + 1}</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="panel stack">
              <MessageSquare size={24} className="text-primary" />
              <h3>{t('nextStep')}</h3>
              <p className="muted">{t('nextBody')}</p>
              <Button asChild variant="outline" className="self-start">
                <Link to={`${base}/chat`}>
                  {t('chat')}
                  <ArrowRight size={15} />
                </Link>
              </Button>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
