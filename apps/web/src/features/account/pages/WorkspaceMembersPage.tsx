import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Tuan (SCRUM-311)
export function WorkspaceMembersPage() {
  return (
    <ScaffoldPage
      title="Workspace"
      description="Manage the workspace and invite members."
      screens={[
        { name: 'Workspace settings', note: 'name and description (SettingRow)' },
        { name: 'Member list', note: 'Avatar, role Badge (Editor, Viewer), remove' },
        { name: 'Invite', note: 'Dialog with email and role' },
      ]}
      uses={['SettingsSection', 'SettingRow', 'ListRow', 'Avatar', 'Badge', 'Dialog', 'Select']}
      doc="docs/ui/account-generation.md"
    />
  )
}
