import { useDemo, type Theme } from '@/stores/demo'
import { useT } from '@/i18n'
import { Sun, Moon, Monitor } from 'lucide-react'
import { Choice } from './choice'
export function ThemeSwitcher() {
  const t = useT(),
    theme = useDemo((s) => s.theme),
    setTheme = useDemo((s) => s.setTheme)
  const Icon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor
  return (
    <div className="row !flex-nowrap !gap-1">
      <Icon size={15} className="shrink-0 text-muted-foreground" />
      <Choice<Theme>
        label={t('theme')}
        value={theme}
        onChange={setTheme}
        options={(['light', 'dark', 'system'] as const).map((value) => ({
          value,
          label: t(value),
        }))}
      />
    </div>
  )
}
