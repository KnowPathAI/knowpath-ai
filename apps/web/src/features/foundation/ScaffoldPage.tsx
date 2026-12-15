import { LearningPreferencesForm } from '@/features/account/components/LearningPreferencesForm'
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { LockKeyhole, Check, Bell, Presentation, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { MockFeaturePage, InlineAlert, DataTable, ErrorPage } from '@/components/shared/common'
import { Choice } from '@/components/shared/preferences'
import { useDemo } from '@/stores/demo'
import { useT, type TextKey } from '@/i18n'
import { fixtures } from '@/mocks/service'
const titles: Record<string, TextKey> = {
  paths: 'paths',
  flashcards: 'flashcards',
  feynman: 'feynman',
  memory: 'memory',
  progress: 'progress',
  studio: 'studio',
  profile: 'profile',
  preferences: 'preferences',
  security: 'security',
  account: 'account',
  ai: 'ai',
  members: 'members',
  sharing: 'sharing',
  integrations: 'integrations',
  notifications: 'notifications',
  monitoring: 'monitoring',
  users: 'users',
  providers: 'providers',
  moderation: 'moderation',
  reports: 'reports',
}
export function Component() {
  const location = useLocation(),
    { wid = 'ml' } = useParams(),
    t = useT(),
    locale = useDemo((s) => s.locale),
    permission = useDemo((s) => s.permission),
    client = useQueryClient()
  const leaf = location.pathname.split('/').at(-1) ?? ''
  const [flipped, setFlipped] = useState(false),
    [dialog, setDialog] = useState(false),
    [tokenScope, setTokenScope] = useState('read')
  const title = titles[leaf]
  const { data: read = [] } = useQuery<string[]>({
    queryKey: ['notification-read'],
    queryFn: async () => [],
    initialData: [],
    staleTime: Infinity,
  })
  if (!title) return <ErrorPage />
  if (['members', 'sharing', 'integrations'].includes(leaf) && permission !== 'Owner') return <ErrorPage code={403} />
  let content
  if (leaf === 'paths')
    content = (
      <div className="panel stack max-w-3xl">
        {(['pathOne', 'pathTwo', 'pathThree'] as const).map((k, i) => (
          <div key={k} className="row justify-between border-b py-5">
            <span className="row">
              {i === 0 ? (
                <Check size={18} className="text-success" />
              ) : i === 2 ? (
                <LockKeyhole size={18} />
              ) : (
                <span className="text-primary">02</span>
              )}
              {t(k)}
            </span>
            {i < 2 && (
              <Button variant="outline" asChild>
                <Link to={`/app/w/${wid}/${i === 0 ? 'wiki' : 'learn/quiz'}`}>{t('continue')}</Link>
              </Button>
            )}
          </div>
        ))}
      </div>
    )
  else if (leaf === 'flashcards')
    content = (
      <div className="panel stack mx-auto max-w-xl items-center py-14 text-center">
        <Badge variant="outline">{t('sample')}</Badge>
        <h2>{t(flipped ? 'cardAnswer' : 'cardPrompt')}</h2>
        <Button onClick={() => setFlipped((v) => !v)}>{t(flipped ? 'reset' : 'flip')}</Button>
        <p className="muted text-xs">{t('scaffoldNote')}</p>
      </div>
    )
  else if (leaf === 'feynman')
    content = (
      <div className="panel stack max-w-3xl">
        <label className="field">
          {t('explain')}
          <Textarea rows={8} />
        </label>
        <Button disabled className="self-start">
          {t('planned')}
        </Button>
      </div>
    )
  else if (leaf === 'memory')
    content = (
      <div className="panel">
        <Tabs defaultValue="events">
          <TabsList className="flex h-auto flex-wrap justify-start">
            {(['events', 'facts', 'learnerProfile'] as const).map((k) => (
              <TabsTrigger key={k} value={k}>
                {t(k)}
              </TabsTrigger>
            ))}
          </TabsList>
          {(['events', 'facts', 'learnerProfile'] as const).map((k) => (
            <TabsContent value={k} key={k} className="py-6">
              <h3>{t(k)}</h3>
              <p className="muted mt-4">
                {t('sample')} · {t('reviewReady')}
              </p>
              <Link className="mt-4 block text-primary" to={`/app/w/${wid}/learn/quiz`}>
                {t('quiz')}
              </Link>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    )
  else if (leaf === 'progress')
    content = (
      <div className="grid gap-5 sm:grid-cols-3">
        {fixtures.graph
          .filter((n) => n.wid === wid)
          .map((n) => (
            <div className="panel stack" key={n.id}>
              <h3>{n.title[locale]}</h3>
              <p className="metric">{Math.round(n.mastery * 100)}%</p>
              <Progress value={n.mastery * 100} aria-label={t('mastery')} />
              <p className="muted text-xs">{t('sample')}</p>
            </div>
          ))}
      </div>
    )
  else if (leaf === 'studio')
    content = (
      <div className="grid gap-6 md:grid-cols-2">
        {(['deck', 'video'] as const).map((k, i) => (
          <div className="panel stack" key={k}>
            <div className="flex aspect-video flex-col justify-between rounded-lg border bg-accent/30 p-6">
              <span className="eyebrow">{t('sample')} · 01</span>
              <h2>{t('connectTitle')}</h2>
              {i ? <Play className="text-primary" /> : <Presentation className="text-primary" />}
            </div>
            <h3>{t(k)}</h3>
            <Button disabled variant="outline">
              {t('export')}
            </Button>
          </div>
        ))}
      </div>
    )
  else if (leaf === 'notifications')
    content = (
      <div className="panel stack">
        <div className="row justify-between">
          <p className="muted">{t('notificationBody')}</p>
          <Button
            variant="outline"
            onClick={() =>
              client.setQueryData(
                ['notification-read'],
                fixtures.notifications.map((n) => n.id),
              )
            }
          >
            {t('markRead')}
          </Button>
        </div>
        {fixtures.notifications.map((n) => (
          <button
            className={`row w-full rounded-lg border p-5 text-left ${read.includes(n.id) ? 'opacity-60' : 'bg-accent/20'}`}
            key={n.id}
            onClick={() =>
              client.setQueryData<string[]>(['notification-read'], (old) => [...new Set([...(old ?? []), n.id])])
            }
          >
            <Bell size={18} className="text-primary" />
            <span className="flex-1">{t(n.kind as TextKey)}</span>
            {read.includes(n.id) && <Check size={16} />}
          </button>
        ))}
      </div>
    )
  else if (['profile', 'preferences'].includes(leaf)) content = <LearningPreferencesForm />
  else if (leaf === 'security')
    content = (
      <div className="panel stack max-w-2xl">
        <label className="field">
          {t('password')}
          <Input type="password" autoComplete="new-password" />
        </label>
        <Button disabled className="self-start">
          {t('planned')}
        </Button>
        <Link to="/forgot-password" className="text-primary">
          {t('forgot')}
        </Link>
      </div>
    )
  else if (leaf === 'account')
    content = (
      <div className="panel stack max-w-2xl">
        <InlineAlert>{t('transfer')}</InlineAlert>
        <Button variant="destructive" className="self-start" onClick={() => setDialog(true)}>
          {t('delete')}
        </Button>
      </div>
    )
  else if (leaf === 'members')
    content = (
      <>
        <DataTable
          rows={[{ id: 'demo-learner', name: 'Demo Learner', role: t('Owner') }]}
          rowKey={(r) => r.id}
          columns={[
            { title: t('name'), render: (r) => r.name },
            { title: t('permission'), render: (r) => r.role },
          ]}
        />
        <Button disabled>{t('invitation')}</Button>
      </>
    )
  else if (leaf === 'sharing')
    content = (
      <div className="panel stack max-w-2xl">
        <label className="row">
          <Switch disabled />
          {t('sharing')}
        </label>
        <p className="muted">{t('pending')}</p>
        <Link className="text-primary" to="/share/connected-learning">
          {t('viewPublic')}
        </Link>
        <div className="row">
          <Link className="text-primary" to="/share/pending">
            403
          </Link>
          <Link className="text-primary" to="/share/revoked">
            410
          </Link>
        </div>
      </div>
    )
  else if (leaf === 'integrations' || leaf === 'ai')
    content = (
      <div className="panel stack max-w-2xl">
        <label className="field">
          {t(leaf === 'ai' ? 'ai' : 'token')}
          <Input readOnly value={leaf === 'ai' ? '••••••••demo' : 'demo_••••_0000'} />
        </label>
        {leaf === 'integrations' && (
          <Choice
            label={t('permission')}
            value={tokenScope}
            onChange={setTokenScope}
            options={[
              { value: 'read', label: t('Viewer') },
              { value: 'write', label: t('Editor') },
            ]}
          />
        )}
        <InlineAlert>{t('token')}</InlineAlert>
        <Button disabled className="self-start">
          {t('planned')}
        </Button>
      </div>
    )
  else if (leaf === 'monitoring')
    content = (
      <>
        <div className="grid gap-5 sm:grid-cols-3">
          {['p50 / p95', 'LLM tokens', 'Queue'].map((label) => (
            <div className="panel" key={label}>
              <p className="muted">{label}</p>
              <p className="metric mt-5">—</p>
              <p className="muted mt-3 text-xs">{t('planned')}</p>
            </div>
          ))}
        </div>
        <div className="panel stack">
          <h2>{t('monitoring')}</h2>
          <InlineAlert>{t('unavailable')}</InlineAlert>
        </div>
      </>
    )
  else if (leaf === 'users')
    content = (
      <DataTable
        rows={[{ id: 'demo-learner', name: 'Demo Learner', role: t('Learner') }]}
        rowKey={(r) => r.id}
        columns={[
          { title: t('name'), render: (r) => r.name },
          { title: t('role'), render: (r) => r.role },
          { title: t('status'), render: () => t('sample') },
        ]}
      />
    )
  else if (leaf === 'providers')
    content = (
      <DataTable
        rows={['OpenAI', 'Anthropic', 'Bedrock', 'Ollama']}
        rowKey={(r) => r}
        columns={[
          { title: t('providers'), render: (r) => r },
          { title: t('status'), render: () => t('planned') },
        ]}
      />
    )
  else
    content = (
      <div className="panel stack">
        <h2>{t(title)}</h2>
        <InlineAlert>{t('unavailable')}</InlineAlert>
        <Button disabled>{t('confirm')}</Button>
      </div>
    )
  return (
    <MockFeaturePage title={title}>
      {content}
      <div className="row flex-wrap border-t pt-6">
        {(location.pathname.includes('/settings/')
          ? ['profile', 'preferences', 'security', 'account', 'ai', 'members', 'sharing', 'integrations']
          : []
        ).map((k) => (
          <Link
            key={k}
            to={
              ['members', 'sharing', 'integrations'].includes(k) ? `/app/w/${wid}/settings/${k}` : `/app/settings/${k}`
            }
            className="text-sm text-primary"
          >
            {t(k as TextKey)}
          </Link>
        ))}
      </div>
      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('confirmTitle')}</DialogTitle>
            <DialogDescription>{t('transfer')}</DialogDescription>
          </DialogHeader>
          <label className="field">
            {t('password')}
            <Input type="password" autoComplete="current-password" />
          </label>
          <label className="row">
            <Checkbox />
            {t('consent')}
          </label>
          <Button disabled variant="destructive">
            {t('delete')} · {t('planned')}
          </Button>
        </DialogContent>
      </Dialog>
    </MockFeaturePage>
  )
}
