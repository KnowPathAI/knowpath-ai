import { Link, Outlet } from 'react-router-dom'
import { Logo } from './common'
import { LanguageSwitcher, ThemeSwitcher, RoleSwitcher } from './preferences'
import { useT } from '@/i18n'
import { DemoButton } from './demo-button'
export function PublicLayout() {
  const t = useT()
  return (
    <>
      <a className="skip" href="#main-content">
        {t('skip')}
      </a>
      <header className="border-b bg-card">
        <div className="landing-wrap flex min-h-20 flex-wrap items-center justify-between gap-4 py-4">
          <Logo />
          <nav className="hidden gap-7 text-sm text-muted-foreground lg:flex">
            <a href="/#how">{t('how')}</a>
            <a href="/#connect">{t('principles')}</a>
            <Link to="/design">{t('designSystem')}</Link>
          </nav>
          <div className="row !gap-2">
            <div className="hidden md:block">
              <ThemeSwitcher />
            </div>
            <LanguageSwitcher />
            <Link to="/login" className="hidden px-3 text-sm sm:block">
              {t('signIn')}
            </Link>
            <DemoButton />
          </div>
        </div>
      </header>
      <Outlet />
      <footer className="border-t">
        <div className="landing-wrap flex flex-wrap items-center justify-between gap-6 py-10">
          <div className="stack !gap-3">
            <Logo />
            <p className="muted text-xs">{t('footer')}</p>
          </div>
          <div className="row">
            <RoleSwitcher />
            <div className="md:hidden">
              <ThemeSwitcher />
            </div>
            <Link to="/design" className="text-primary">
              {t('designSystem')}
            </Link>
          </div>
        </div>
      </footer>
    </>
  )
}
