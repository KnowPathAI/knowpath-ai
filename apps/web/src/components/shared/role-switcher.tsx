import { useDemo, type Role } from '@/stores/demo'
import { useT } from '@/i18n'
import { Choice } from './choice'
export function RoleSwitcher() {
  const t = useT(),
    role = useDemo((s) => s.role),
    set = useDemo((s) => s.setRole)
  return (
    <Choice<Role>
      label={t('role')}
      value={role}
      onChange={set}
      options={(['Guest', 'Learner', 'Admin'] as const).map((value) => ({
        value,
        label: `${t('demo')} · ${t(value)}`,
      }))}
    />
  )
}
