import { useState } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import publicData from '@/mocks/public.json'
import { useT } from '@/i18n'
import { useDemo } from '@/stores/demo'
import { PageHeader, ErrorPage, InlineAlert } from '@/components/shared/common'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogTitle, DialogHeader, DialogDescription } from '@/components/ui/dialog'
export function Component() {
  const t = useT(),
    { slug, pid } = useParams(),
    location = useLocation(),
    locale = useDemo((s) => s.locale)
  const [report, setReport] = useState(false),
    [reason, setReason] = useState(''),
    [reported, setReported] = useState(false)
  if (slug === 'revoked') return <ErrorPage code={410} />
  if (slug === 'pending')
    return (
      <div className="page">
        <InlineAlert>{t('pending')}</InlineAlert>
        <ErrorPage code={403} />
      </div>
    )
  if (slug !== publicData.slug || (pid && !publicData.pages.some((p) => p.id === pid))) return <ErrorPage />
  const graph = location.pathname.endsWith('/graph'),
    page = publicData.pages.find((p) => p.id === pid)
  return (
    <main id="main-content" className="landing-wrap stack py-16">
      <PageHeader
        title={page?.title[locale] ?? publicData.title[locale]}
        description={t('publicNote')}
        actions={
          <Button variant="outline" disabled={reported} onClick={() => setReport(true)}>
            {t('report')}
          </Button>
        }
      />
      <div className="row">
        <Link to={`/share/${slug}`} className="text-primary">
          {t('wiki')}
        </Link>
        <Link to={`/share/${slug}/graph`} className="text-primary">
          {t('graph')}
        </Link>
      </div>
      {graph ? (
        <div className="panel">
          <svg viewBox="0 0 700 240" className="max-h-72 w-full" role="img" aria-label={t('graph')}>
            <line x1="180" y1="100" x2="520" y2="100" className="graph-line" />
            {publicData.pages.map((p, i) => (
              <g key={p.id}>
                <circle cx={180 + i * 340} cy="100" r="24" fill="var(--accent)" stroke="var(--primary)" />
                <text x={180 + i * 340} y="160" textAnchor="middle" fill="var(--foreground)" fontSize="13">
                  {p.title[locale]}
                </text>
              </g>
            ))}
          </svg>
          <div className="row">
            {publicData.pages.map((p) => (
              <Button key={p.id} asChild variant="outline">
                <Link to={`/share/${slug}/wiki/${p.id}`}>{p.title[locale]}</Link>
              </Button>
            ))}
          </div>
        </div>
      ) : page ? (
        <article className="panel max-w-3xl text-base leading-8">{page.content[locale]}</article>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {publicData.pages.map((p) => (
            <Link className="panel hover-lift stack" key={p.id} to={`/share/${slug}/wiki/${p.id}`}>
              <h2>{p.title[locale]}</h2>
              <p className="muted">{p.content[locale]}</p>
            </Link>
          ))}
        </div>
      )}
      <Dialog open={report} onOpenChange={setReport}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('report')}</DialogTitle>
            <DialogDescription>{t('session')}</DialogDescription>
          </DialogHeader>
          <label className="field">
            {t('reportReason')}
            <Input value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <Button
            disabled={reason.trim().length < 2}
            onClick={() => {
              setReported(true)
              setReport(false)
              toast.info(t('reportSaved'))
            }}
          >
            {t('save')}
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  )
}
