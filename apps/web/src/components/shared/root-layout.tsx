import { cancelUploads } from '@/mocks/upload'
import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { PanelLeftClose, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeSwitcher, RoleSwitcher, PermissionSwitcher } from './preferences'
import { useDemo } from '@/stores/demo'
import { useT } from '@/i18n'
import { AppSidebar } from './app-sidebar'
import { AppTopbar } from './app-topbar'
import { MobileNav } from './mobile-nav'
export function RootLayout({ admin = false }: { admin?: boolean }) {
  const t = useT(),
    collapsed = useDemo((s) => s.collapsed),
    toggle = useDemo((s) => s.toggleSidebar),
    client = useQueryClient()
  const [mobile, setMobile] = useState(false)
  useEffect(() => () => cancelUploads(client), [client])
  return (
    <div className="flex min-h-screen">
      <a href="#main-content" className="skip">
        {t('skip')}
      </a>
      <aside
        className={`sticky top-0 hidden h-dvh shrink-0 border-r bg-card lg:block ${collapsed ? 'w-[72px]' : 'w-[248px]'}`}
      >
        <AppSidebar compact={collapsed} admin={admin} />
        <Button
          className="absolute bottom-3 right-3"
          variant="outline"
          size="icon"
          onClick={toggle}
          aria-label={t('collapse')}
        >
          <PanelLeftClose size={16} />
        </Button>
      </aside>
      <div className="min-w-0 flex-1">
        <AppTopbar onMenu={() => setMobile(true)} admin={admin} />
        <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-background px-5 py-2 text-xs md:px-8">
          <span className="muted hidden xl:block">{t('session')}</span>
          <div className="row !gap-2">
            <RoleSwitcher />
            {!admin && <PermissionSwitcher />}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                cancelUploads(client)
                useDemo.getState().resetSession()
                cancelUploads(client)
                useDemo.getState().resetSession()
                client.clear()
                toast.success(t('resetDone'))
              }}
            >
              <RotateCcw size={14} />
              <span className="hidden sm:inline">{t('reset')}</span>
            </Button>
          </div>
          <div className="sm:hidden">
            <ThemeSwitcher />
          </div>
        </div>
        <main id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <MobileNav open={mobile} onOpenChange={setMobile} admin={admin} />
    </div>
  )
}
