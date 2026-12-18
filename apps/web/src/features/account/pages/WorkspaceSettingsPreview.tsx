// Reference design for SCRUM-311: workspace as a Settings page with General and Members tabs.
// The counts in the Summary card (pages, files) are placeholders, replace them with real data when the API exists.
import { useNavigate } from 'react-router-dom'
import { Check, Minus, Plus, Trash2 } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { Input, SearchInput } from '@/components/ui/input'
import { KeyValue } from '@/components/ui/key-value'
import { Table, THead, TR, TH, TD } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MemberRow } from '@/components/shared/member-row'
import { PageHeader } from '@/components/shared/page-header'
import { SettingRow } from '@/components/shared/setting-row'
import { initialMembers, workspaceInfo } from '@/mocks/account-generation'

function Summary() {
  return (
    <Card className="grid gap-2 hover:shadow-none">
      <div className="flex items-center gap-3">
        <Avatar name="Machine Learning" size="lg" className="rounded-lg" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{workspaceInfo.name}</p>
          <p className="text-xs text-muted-foreground">Created Dec 16, 2026</p>
        </div>
      </div>
      <dl className="mt-1 divide-y divide-border border-t border-border">
        <KeyValue label="Owner">Nguyen Huu Minh Tuan</KeyValue>
        <KeyValue label="Members">4</KeyValue>
        <KeyValue label="Wiki pages">12</KeyValue>
        <KeyValue label="Sources">8 files</KeyValue>
      </dl>
    </Card>
  )
}

function InviteCard() {
  return (
    <Card className="flex items-center justify-between gap-3 border-transparent bg-foreground text-background hover:shadow-none">
      <div>
        <p className="text-sm font-semibold">Invite people</p>
        <p className="text-xs opacity-70">Editors change the wiki. Viewers read only.</p>
      </div>
      <Button variant="outline" size="sm" className="text-foreground">
        <Icon icon={Plus} /> Invite
      </Button>
    </Card>
  )
}

function General() {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid gap-6">
        <Card className="p-0 hover:shadow-none">
          <div className="p-5 pb-3">
            <h2 className="text-base font-semibold">About this workspace</h2>
            <p className="text-sm text-muted-foreground">Shown in the workspace switcher.</p>
          </div>
          <div className="divide-y divide-border border-t border-border px-5">
            <SettingRow title="Logo" description="PNG or JPG, under 2 MB">
              <div className="flex items-center gap-3">
                <Avatar name="Machine Learning" size="lg" className="rounded-lg" />
                <Button variant="outline" size="sm">
                  Change
                </Button>
              </div>
            </SettingRow>
            <SettingRow title="Name">
              <Input aria-label="Name" className="w-80" defaultValue={workspaceInfo.name} />
            </SettingRow>
            <SettingRow title="Description" description="Optional">
              <Input aria-label="Description" className="w-80" defaultValue="Lecture notes and exam material" />
            </SettingRow>
          </div>
          <div className="flex justify-end gap-2 rounded-b-xl border-t border-border bg-surface px-5 py-3">
            <Button variant="outline">Cancel</Button>
            <Button>Save changes</Button>
          </div>
        </Card>
        <Card className="flex items-center justify-between gap-4 hover:shadow-none">
          <div>
            <p className="text-sm font-semibold text-danger">Delete workspace</p>
            <p className="text-sm text-muted-foreground">
              Removes all sources, wiki and generated content. This cannot be undone.
            </p>
          </div>
          <Button variant="outline" className="text-danger">
            <Icon icon={Trash2} /> Delete workspace
          </Button>
        </Card>
      </div>
      <div className="grid gap-4">
        <Summary />
        <InviteCard />
      </div>
    </div>
  )
}

function Perm({ label, editor, viewer }: { label: string; editor: boolean; viewer: boolean }) {
  const mark = (on: boolean) =>
    on ? (
      <Icon icon={Check} className="mx-auto text-success" />
    ) : (
      <Icon icon={Minus} className="mx-auto text-muted-foreground" />
    )
  return (
    <TR>
      <TD>{label}</TD>
      <TD className="text-center">{mark(editor)}</TD>
      <TD className="text-center">{mark(viewer)}</TD>
    </TR>
  )
}

function Members() {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid gap-6">
        <Card className="p-0 hover:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3 p-5 pb-3">
            <div>
              <h2 className="text-base font-semibold">Team members</h2>
              <p className="text-sm text-muted-foreground">4 people · 1 pending invite</p>
            </div>
            <div className="flex items-center gap-2">
              <SearchInput aria-label="Search members" placeholder="Search members" className="w-56" />
              <Button>
                <Icon icon={Plus} /> Invite member
              </Button>
            </div>
          </div>
          <ul className="divide-y divide-border border-t border-border px-5">
            {initialMembers.map((m, i) => (
              <MemberRow
                key={m.id}
                name={m.name}
                email={m.email}
                role={m.role}
                isYou={i === 0}
                pending={m.status === 'pending'}
                onRoleChange={m.role === 'owner' ? undefined : () => {}}
                onRemove={m.role === 'owner' ? undefined : () => {}}
              />
            ))}
          </ul>
        </Card>
        <Card className="p-0 hover:shadow-none">
          <div className="p-5 pb-3">
            <h2 className="text-base font-semibold">What each role can do</h2>
          </div>
          <Table>
            <THead>
              <TR>
                <TH>Permission</TH>
                <TH className="text-center">Editor</TH>
                <TH className="text-center">Viewer</TH>
              </TR>
            </THead>
            <tbody>
              <Perm label="Read wiki and chat" editor viewer />
              <Perm label="Edit wiki pages" editor viewer={false} />
              <Perm label="Generate slides and video" editor viewer={false} />
            </tbody>
          </Table>
        </Card>
      </div>
      <div className="grid gap-4">
        <Summary />
        <InviteCard />
      </div>
    </div>
  )
}

export function WorkspaceSettingsPreview({ tab }: { tab: 'general' | 'members' }) {
  const navigate = useNavigate()
  return (
    <div className="mx-auto grid max-w-[1280px] gap-6 p-6 sm:p-8">
      <PageHeader title="Settings" description="Manage this workspace and who can use it." />
      <Tabs value={tab} onValueChange={(v) => navigate(`/workspace/settings/${v}`)}>
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="members">
            Members{' '}
            <Badge tone="info" className="ml-1 h-5">
              4
            </Badge>
          </TabsTrigger>
        </TabsList>
      </Tabs>
      {tab === 'general' ? <General /> : <Members />}
    </div>
  )
}
