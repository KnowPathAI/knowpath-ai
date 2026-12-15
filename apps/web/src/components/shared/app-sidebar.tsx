import { Link, NavLink, useParams } from 'react-router-dom'
import { Network, Shield, Activity, Users, Server, Flag, ArrowUpRight } from 'lucide-react'
import { Logo } from './common'
import { useT } from '@/i18n'
import { WorkspaceSwitcher } from './workspace-switcher'
import { navigationGroups as groups } from '@/lib/navigation'
export function AppSidebar({
  admin = false,
  onNavigate,
  compact = false,
}: {
  admin?: boolean
  onNavigate?: () => void
  compact?: boolean
}) {
  const t = useT(),
    { wid = 'ml' } = useParams()
  const sections = admin
    ? [
        {
          title: 'admin' as const,
          items: [
            { key: 'monitoring' as const, path: '/admin/monitoring', icon: Activity },
            { key: 'users' as const, path: '/admin/users', icon: Users },
            { key: 'providers' as const, path: '/admin/providers', icon: Server },
            { key: 'moderation' as const, path: '/admin/moderation', icon: Shield },
            { key: 'reports' as const, path: '/admin/reports', icon: Flag },
          ],
        },
      ]
    : groups
  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto p-4">
      <div className="px-1">
        {compact ? (
          <Link to="/" aria-label="KnowPath AI">
            <Network className="text-primary" />
          </Link>
        ) : (
          <Logo />
        )}
      </div>
      {!admin && !compact && <WorkspaceSwitcher />}
      <nav className="flex-1 space-y-5" aria-label={t(admin ? 'admin' : 'workspace')}>
        {sections.map((g) => (
          <div key={g.title}>
            {!compact && (
              <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                {t(g.title)}
              </p>
            )}
            <div className="space-y-1">
              {g.items.map((item) => (
                <NavLink
                  key={item.key}
                  title={compact ? t(item.key) : undefined}
                  onClick={onNavigate}
                  to={item.path.startsWith('/') ? item.path : `/app/w/${wid}/${item.path}`}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <item.icon size={18} className="shrink-0" />
                  {compact ? <span className="sr-only">{t(item.key)}</span> : t(item.key)}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      {!compact && (
        <div className="rounded-xl border bg-background p-4">
          <p className="font-medium">{t('eyebrow')}</p>
          <p className="muted mt-2 text-xs">{t('session')}</p>
          <Link to="/design" className="mt-3 flex items-center justify-between text-xs text-primary">
            {t('designSystem')}
            <ArrowUpRight size={14} />
          </Link>
        </div>
      )}
    </div>
  )
}
