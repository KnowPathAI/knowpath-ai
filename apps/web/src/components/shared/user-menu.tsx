import { useNavigate } from 'react-router-dom'
import { UserRound, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { useDemo } from '@/stores/demo'
import { useT } from '@/i18n'
export function UserMenu() {
  const t = useT(),
    setRole = useDemo((s) => s.setRole),
    navigate = useNavigate()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label={t('account')}>
          <UserRound size={17} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>{t('demo')}</DropdownMenuLabel>
        {(['profile', 'preferences', 'security', 'account', 'ai'] as const).map((k) => (
          <DropdownMenuItem key={k} onSelect={() => navigate(`/app/settings/${k}`)}>
            {t(k)}
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem
          onSelect={() => {
            setRole('Guest')
            navigate('/')
          }}
        >
          <LogOut />
          {t('home')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
