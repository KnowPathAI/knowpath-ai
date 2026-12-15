import { useDemo } from '@/stores/demo'
import { useT } from '@/i18n'
import { Choice } from './choice'
export function LanguageSwitcher() {
  const t = useT(),
    locale = useDemo((s) => s.locale),
    set = useDemo((s) => s.setLocale)
  return (
    <Choice
      label={t('language')}
      value={locale}
      onChange={set}
      options={[
        { value: 'en', label: 'EN' },
        { value: 'vi', label: 'VI' },
      ]}
    />
  )
}
