import { useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { useT, type TextKey } from '@/i18n'
import { fixtures } from '@/mocks/service'
export function NotificationMenu() {
  const t = useT(),
    navigate = useNavigate()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t('notifications')} className="relative">
          <Bell size={18} />
          <span className="absolute right-2 top-1.5 size-1.5 rounded-full bg-primary" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="max-w-[90vw]">
        <DropdownMenuLabel>{t('notifications')}</DropdownMenuLabel>
        {fixtures.notifications.map((n) => (
          <DropdownMenuItem key={n.id} onSelect={() => navigate('/app/notifications')}>
            {t(n.kind as TextKey)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
