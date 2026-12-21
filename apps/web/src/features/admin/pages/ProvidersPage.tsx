import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Nguyen (SCRUM-308)
export function ProvidersPage() {
  return (
    <ScaffoldPage
      title="Providers and quota"
      description="Configure AI providers and usage limits."
      screens={[
        { name: 'Provider list', note: 'provider, model and status' },
        { name: 'Quota settings', note: 'limits per workspace or user (SettingRow)' },
      ]}
      uses={['SettingsSection', 'SettingRow', 'Select', 'Input', 'Badge', 'Table']}
      doc="docs/ui/qa-admin.md"
    />
  )
}
