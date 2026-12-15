import { useDemo, type Permission } from '@/stores/demo'
import { useT, type TextKey } from '@/i18n'
import { Choice } from './choice'
export function PermissionSwitcher() {
  const t = useT(),
    permission = useDemo((s) => s.permission),
    set = useDemo((s) => s.setPermission)
  return (
    <Choice<Permission>
      label={t('permission')}
      value={permission}
      onChange={set}
      options={(['Owner', 'Editor', 'Viewer'] as const).map((value) => ({
        value,
        label: t(value as TextKey),
      }))}
    />
  )
}
