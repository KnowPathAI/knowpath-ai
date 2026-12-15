import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Search, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeSwitcher, LanguageSwitcher } from './preferences'
import { useT, type TextKey } from '@/i18n'
import { GlobalSearchDialog } from './global-search-dialog'
import { NotificationMenu } from './notification-menu'
import { UserMenu } from './user-menu'
import { navigationGroups as groups } from '@/lib/navigation'
export function AppTopbar({ onMenu, admin = false }: { onMenu: () => void; admin?: boolean }) {
  const t = useT(),
    [search, setSearch] = useState(false),
    location = useLocation()
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch((s) => !s)
      }
    }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
  const last = location.pathname.split('/').at(-1) ?? 'overview'
  const known: Record<string, TextKey> = {
    ...Object.fromEntries(groups.flatMap((g) => g.items).map((i) => [i.path.split('/').at(-1), i.key])),
    profile: 'profile',
    preferences: 'preferences',
    security: 'security',
    account: 'account',
    ai: 'ai',
    members: 'members',
    sharing: 'sharing',
    integrations: 'integrations',
    monitoring: 'monitoring',
    users: 'users',
    providers: 'providers',
    moderation: 'moderation',
    reports: 'reports',
  }
  const label =
    known[last] ??
    (location.pathname.includes('/wiki/') ? 'wiki' : location.pathname.includes('/chat/') ? 'chat' : 'overview')
  return (
    <>
      <header className="flex min-h-18 items-center justify-between gap-3 border-b bg-card px-4 md:px-8">
        <div className="row !flex-nowrap">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenu} aria-label={t('openMenu')}>
            <Menu />
          </Button>
          <div className="hidden items-center gap-3 text-sm md:flex">
            <span className="muted">{t(admin ? 'admin' : 'workspace')}</span>
            <span className="muted">/</span>
            <span>{t(label)}</span>
          </div>
        </div>
        <div className="row !flex-nowrap !gap-2">
          {!admin && (
            <Button variant="ghost" onClick={() => setSearch(true)} aria-label={t('search')}>
              <Search size={17} />
              <span className="hidden text-muted-foreground xl:inline">{t('search')}</span>
              <kbd className="hidden rounded border px-1.5 text-[11px] xl:inline">⌘ K</kbd>
            </Button>
          )}
          <div className="hidden sm:block">
            <ThemeSwitcher />
          </div>
          <LanguageSwitcher />
          <NotificationMenu />
          <UserMenu />
        </div>
      </header>
      {!admin && <GlobalSearchDialog open={search} onOpenChange={setSearch} />}
    </>
  )
}
