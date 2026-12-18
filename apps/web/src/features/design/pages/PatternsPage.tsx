import { Link } from 'react-router-dom'
import { useState } from 'react'
import { WorkspaceTopbar } from '@/components/shared/workspace-topbar'
import { Button } from '@/components/ui/button'
import { Input, Textarea } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { EditorColumns } from '@/components/shared/editor-columns'
import { EditorHeader } from '@/components/shared/editor-header'
import { SectionTitle } from '@/components/shared/section-title'
import { LoginForm } from '@/components/shared/login-form'
import { SettingRow } from '@/components/shared/setting-row'
import { SettingsSection } from '@/components/shared/settings-section'
import { Field } from '@/components/ui/field'
import { PenLine, Settings } from 'lucide-react'
import { Block, DocPage } from './Block'

export function PatternsPage() {
  const [workspace, setWorkspace] = useState('personal')
  return (
    <DocPage
      title="Form patterns"
      description="Ready-made layouts built from the basics. Full pages that use them: Settings, Login, Prompt editor."
    >
      <Block title="Workspace topbar">
        <WorkspaceTopbar value={workspace} onChange={setWorkspace} />
      </Block>
      <Block title="Setting rows">
        <div className="max-w-2xl">
          <SettingsSection title="Preferences">
            <SettingRow title="Language" description="Interface language.">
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
            <SettingRow title="Weekly digest">
              <Switch defaultChecked aria-label="Weekly digest" />
            </SettingRow>
            <SettingRow title="Delete account">
              <Button variant="danger">Delete</Button>
            </SettingRow>
          </SettingsSection>
        </div>
      </Block>
      <Block title="Login form">
        <div className="max-w-sm rounded-2xl border border-border p-6">
          <LoginForm />
        </div>
        <p className="text-sm text-muted-foreground">
          Full pages:{' '}
          <Link to="/login" className="text-primary hover:underline">
            Login
          </Link>
          ,{' '}
          <Link to="/register" className="text-primary hover:underline">
            Register
          </Link>
          ,{' '}
          <Link to="/forgot-password" className="text-primary hover:underline">
            Forgot password
          </Link>
          .
        </p>
      </Block>
      <Block title="Editor layout (header + two columns)">
        <div className="flex h-96 flex-col overflow-hidden rounded-2xl border border-border">
          <EditorHeader
            title="My Prompt"
            status="Draft"
            starred={false}
            onStar={() => {}}
            actions={<Button size="sm">Save</Button>}
          />
          <EditorColumns
            left={
              <>
                <SectionTitle icon={PenLine}>Details</SectionTitle>
                <Field label="Title" htmlFor="t">
                  <Input id="t" placeholder="Title" />
                </Field>
                <Field label="Body" htmlFor="b">
                  <Textarea id="b" />
                </Field>
              </>
            }
            right={<SectionTitle icon={Settings}>Settings & tips</SectionTitle>}
          />
        </div>
      </Block>
    </DocPage>
  )
}
