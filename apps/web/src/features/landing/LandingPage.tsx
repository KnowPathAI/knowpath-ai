import { Link } from 'react-router-dom'
import { ArrowRight, ArrowDown, FileText, BookOpen, Network, Check, Play, LockKeyhole } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DemoButton } from '@/components/shared/demo-button'
import { ScrollScene, AnimationPlayer } from '@/components/motion/scroll-scene'
import { useDemo } from '@/stores/demo'
import { useT } from '@/i18n'
import { fixtures } from '@/mocks/service'
import { KnowledgePreview } from './components/KnowledgePreview'

export function Component() {
  const t = useT(),
    locale = useDemo((s) => s.locale)
  const source = fixtures.sources[0]
  return (
    <main id="main-content">
      <section className="landing-wrap grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="eyebrow mb-7 row">
            <span className="h-px w-8 bg-primary" />
            {t('eyebrow')}
          </p>
          <h1 className="hero-title">
            {t('heroA')}
            <br />
            <span className="text-primary">{t('heroB')}</span>
          </h1>
          <p className="scene-copy max-w-xl">{t('heroBody')}</p>
          <div className="row mt-9">
            <DemoButton large />
            <a href="#how" className="row px-3 text-sm">
              {t('explore')}
              <ArrowDown size={15} />
            </a>
          </div>
          <p className="muted mt-5 text-xs">{t('noAccount')}</p>
        </div>
        <KnowledgePreview />
      </section>
      <div className="border-y bg-card">
        <div className="landing-wrap flex flex-wrap justify-between gap-4 py-5 text-xs font-medium tracking-wide text-muted-foreground">
          {['PDF', 'DOCX', 'PPTX', 'MARKDOWN', 'WEB', 'AUDIO / VIDEO'].map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </div>
      <div id="how" className="landing-wrap">
        <ScrollScene className="scene scene-grid">
          <div data-reveal>
            <p className="eyebrow mb-5">01 / {t('sources')}</p>
            <h2 className="scene-title">{t('problemTitle')}</h2>
            <p className="scene-copy">{t('problemBody')}</p>
          </div>
          <div className="space-y-3 p-5" data-reveal>
            {fixtures.sources
              .filter((s) => s.wid === 'ml')
              .map((s) => (
                <div className="source-paper row" key={s.id}>
                  <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                    <FileText size={20} />
                  </span>
                  <div>
                    <p className="font-medium">{s.title[locale]}</p>
                    <p className="muted text-xs">PDF · {t('sample')}</p>
                  </div>
                </div>
              ))}
          </div>
        </ScrollScene>
        <ScrollScene className="scene scene-grid border-t">
          <div data-reveal>
            <AnimationPlayer />
          </div>
          <div data-reveal>
            <p className="eyebrow mb-5">02 / {t('workspace')}</p>
            <h2 className="scene-title">{t('ingestTitle')}</h2>
            <p className="scene-copy">{t('ingestBody')}</p>
          </div>
        </ScrollScene>
        <ScrollScene pin className="scene scene-grid border-t">
          <div data-reveal>
            <p className="eyebrow mb-5">03 / {t('chat')}</p>
            <h2 className="scene-title">{t('askTitle')}</h2>
            <p className="scene-copy">{t('askBody')}</p>
            <div className="mt-7">
              <DemoButton />
            </div>
          </div>
          <div className="panel stack" data-reveal>
            <div className="row">
              <span className="flex size-8 items-center justify-center rounded-full bg-accent text-primary">
                <Network size={18} />
              </span>
              <span className="text-sm font-medium">KnowPath AI</span>
              <Badge variant="outline">{t('sample')}</Badge>
            </div>
            <h3>{source.title[locale]}</h3>
            <p className="leading-7" data-citation-highlight>
              {source.passage.text[locale]}
            </p>
            <div className="rounded-lg border bg-background p-4">
              <p className="row text-sm text-primary">
                <FileText size={16} />
                {source.name} · {t('page')} {source.passage.page}
              </p>
              <p className="muted mt-2 text-xs">{t('excerpt')}</p>
            </div>
          </div>
        </ScrollScene>
        <div id="connect">
          <ScrollScene className="scene scene-grid border-t">
            <div data-reveal>
              <KnowledgePreview />
            </div>
            <div data-reveal>
              <p className="eyebrow mb-5">04 / {t('knowledge')}</p>
              <h2 className="scene-title">{t('connectTitle')}</h2>
              <p className="scene-copy">{t('connectBody')}</p>
              <Link to="/share/connected-learning" className="row mt-6 text-primary">
                {t('viewPublic')}
                <ArrowRight size={16} />
              </Link>
            </div>
          </ScrollScene>
        </div>
        <ScrollScene className="scene scene-grid border-t">
          <div data-reveal>
            <p className="eyebrow mb-5">05 / {t('learning')}</p>
            <h2 className="scene-title">{t('learnTitle')}</h2>
            <p className="scene-copy">{t('learnBody')}</p>
          </div>
          <div className="panel stack" data-reveal>
            <div className="row justify-between">
              <BookOpen className="text-primary" />
              <Badge variant="outline">{t('sample')}</Badge>
            </div>
            {['pathOne', 'pathTwo', 'pathThree'].map((k, i) => (
              <div key={k} className="row border-b pb-5">
                <span className="flex size-8 items-center justify-center rounded-full bg-accent text-primary">
                  {i === 0 ? <Check size={15} /> : i === 2 ? <LockKeyhole size={15} /> : 2}
                </span>
                <span>{t(k as 'pathOne')}</span>
              </div>
            ))}
          </div>
        </ScrollScene>
        <ScrollScene className="scene scene-grid border-t">
          <div className="panel relative aspect-video overflow-hidden bg-accent/30" data-reveal>
            <span className="eyebrow">KnowPath AI / {t('deck')}</span>
            <h3 className="mt-10 max-w-xs !text-3xl">{t('connectTitle')}</h3>
            <p className="muted mt-5 text-xs">01 — {t('sample')}</p>
            <div className="absolute bottom-5 right-5 flex size-12 items-center justify-center rounded-full border bg-card text-primary">
              <Play size={18} />
            </div>
          </div>
          <div data-reveal>
            <p className="eyebrow mb-5">06 / {t('create')}</p>
            <h2 className="scene-title">{t('shareTitle')}</h2>
            <p className="scene-copy">{t('shareBody')}</p>
            <Badge variant="outline" className="mt-6">
              {t('planned')}
            </Badge>
          </div>
        </ScrollScene>
      </div>
      <section className="border-t bg-card py-20 md:py-28">
        <div className="landing-wrap text-center">
          <p className="eyebrow mb-5">KnowPath AI</p>
          <h2 className="scene-title mx-auto">{t('closing')}</h2>
          <div className="row mt-8 justify-center">
            <DemoButton large />
            <Button asChild size="lg" variant="outline">
              <Link to="/login">{t('signIn')}</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}
