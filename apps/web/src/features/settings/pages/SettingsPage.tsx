import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { PageHeader } from '@/components/shared/page-header'
import { useTheme } from '@/hooks/use-theme'
import { SettingRow } from '@/components/shared/setting-row'
import { SettingsSection } from '@/components/shared/settings-section'

export function SettingsPage() {
  const { theme, setTheme } = useTheme()
  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-8 p-8">
      <PageHeader title="Settings" />
      <SettingsSection title="Profile">
        <SettingRow title="Name" description="Shown to teammates.">
          <Input defaultValue="Tu Phuc Nguyen" className="w-56" aria-label="Name" />
        </SettingRow>
        <SettingRow title="Email" description="Used to sign in.">
          <Input defaultValue="member@example.com" className="w-56" disabled aria-label="Email" />
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="Appearance">
        <SettingRow title="Theme">
          <RadioGroup value={theme} onValueChange={setTheme} className="grid-flow-col gap-5">
            {['light', 'dark'].map((t) => (
              <div key={t} className="flex items-center gap-2">
                <RadioItem id={`theme-${t}`} value={t} />
                <Label htmlFor={`theme-${t}`} className="font-normal capitalize">
                  {t}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </SettingRow>
        <SettingRow title="Language">
          <Select defaultValue="en">
            <SelectTrigger aria-label="Language" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="vi">Tiếng Việt</SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="Notifications">
        <SettingRow title="Weekly digest" description="A summary of what changed in your wiki.">
          <Switch defaultChecked aria-label="Weekly digest" />
        </SettingRow>
        <SettingRow title="Source ready" description="Tell me when an import finishes.">
          <Switch defaultChecked aria-label="Source ready" />
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="Danger zone">
        <SettingRow title="Delete account" description="Removes your workspaces and sources.">
          <Button variant="danger" onClick={() => toast.error('Not available in the demo')}>
            Delete
          </Button>
        </SettingRow>
      </SettingsSection>
    </div>
  )
}
