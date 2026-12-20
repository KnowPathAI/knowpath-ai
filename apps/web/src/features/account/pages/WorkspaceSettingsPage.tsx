import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Check, Minus, Plus, Trash2, UserPlus, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Alert } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, THead, TR, TH, TD } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { EmptyState } from '@/components/shared/empty-state'
import { MemberRow } from '@/components/shared/member-row'
import { PageHeader } from '@/components/shared/page-header'
import { SettingRow } from '@/components/shared/setting-row'
import { useMockState, type MockState } from '@/hooks/use-mock-state'
import { initialMembers, workspaceInfo, type Member } from '@/mocks/account-generation'
import { InviteMemberDialog } from '../InviteMemberDialog'

export type SettingsTab = 'general' | 'members'

type Profile = { name: string; description: string }

// In the "empty" demo state only the owner is shown; people invited in this session still appear.
const hiddenIds = new Set(initialMembers.filter((member) => member.role !== 'owner').map((member) => member.id))
function visibleMembers(members: Member[], state: MockState) {
  return state === 'empty' ? members.filter((member) => !hiddenIds.has(member.id)) : members
}

function GeneralTab({
  state,
  retry,
  saved,
  setSaved,
  draft,
  setDraft,
}: {
  state: MockState
  retry: () => void
  saved: Profile
  setSaved: (profile: Profile) => void
  draft: Profile
  setDraft: (profile: Profile) => void
}) {
  const navigate = useNavigate()
  const { name, description } = draft
  const setName = (value: string) => setDraft({ ...draft, name: value })
  const setDescription = (value: string) => setDraft({ ...draft, description: value })
  const [deleteOpen, setDeleteOpen] = useState(false)
  const loading = state === 'loading'
  // A failed load must not show fixture data as if it were real, nor allow saving it.
  const failed = state === 'error'
  const locked = loading || failed

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <Card className="p-0 hover:shadow-none">
        <div className="p-5 pb-3">
          <h2 className="text-base font-semibold">About this workspace</h2>
          <p className="text-sm text-muted-foreground">Shown in the workspace switcher.</p>
        </div>
        <div className="divide-y divide-border border-t border-border px-5">
          {loading ? (
            <div className="grid gap-4 py-4" aria-busy>
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
            </div>
          ) : failed ? (
            <div className="grid gap-3 py-4">
              <Alert tone="danger" title="Could not load workspace settings">
                Check your connection and try again.
              </Alert>
              <div>
                <Button variant="outline" size="sm" onClick={retry}>
                  Try again
                </Button>
              </div>
            </div>
          ) : (
            <>
              <SettingRow title="Logo" description="PNG or JPG, under 2 MB">
                <div className="flex items-center gap-3">
                  <Avatar name={name || saved.name} size="lg" className="rounded-lg" />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toast.info('Logo upload is not available in the mock')}
                  >
                    Change
                  </Button>
                </div>
              </SettingRow>
              <SettingRow title="Name">
                <div className="grid gap-1.5">
                  <Input
                    aria-label="Name"
                    aria-invalid={!name.trim() || undefined}
                    aria-describedby={!name.trim() ? 'workspace-name-error' : undefined}
                    className="w-full sm:w-80"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  {!name.trim() && (
                    <p id="workspace-name-error" className="text-xs text-danger">
                      Enter a workspace name.
                    </p>
                  )}
                </div>
              </SettingRow>
              <SettingRow title="Description" description="Optional">
                <Input
                  aria-label="Description"
                  className="w-full sm:w-80"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </SettingRow>
            </>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-2 rounded-b-xl border-t border-border bg-surface px-5 py-3">
          <Button
            variant="outline"
            disabled={locked}
            onClick={() => {
              setDraft(saved)
            }}
          >
            Cancel
          </Button>
          <Button
            disabled={locked || !name.trim()}
            onClick={() => {
              const next = { name: name.trim(), description: description.trim() }
              setSaved(next)
              setDraft(next)
              toast.success('Workspace saved')
            }}
          >
            Save changes
          </Button>
        </div>
      </Card>

      <Card className="flex flex-wrap items-center justify-between gap-4 hover:shadow-none">
        <div>
          <p className="text-sm font-semibold text-danger">Delete workspace</p>
          <p className="text-sm text-muted-foreground">
            Removes all sources, wiki and generated content. This cannot be undone.
          </p>
        </div>
        <Button variant="outline" className="text-danger" disabled={locked} onClick={() => setDeleteOpen(true)}>
          <Icon icon={Trash2} /> Delete workspace
        </Button>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this workspace?"
        description={`"${saved.name}" and everything in it will be removed. This cannot be undone.`}
        confirmLabel="Delete workspace"
        destructive
        onConfirm={() => {
          toast.success('Workspace deleted')
          navigate('/home')
        }}
      />
    </div>
  )
}

function Perm({ label, editor, viewer }: { label: string; editor: boolean; viewer: boolean }) {
  const mark = (on: boolean, who: string) => (
    <>
      {on ? (
        <Icon icon={Check} className="mx-auto text-success" />
      ) : (
        <Icon icon={Minus} className="mx-auto text-muted-foreground" />
      )}
      <span className="sr-only">{`${who} ${on ? 'can' : 'cannot'}`}</span>
    </>
  )
  return (
    <TR>
      <TD>{label}</TD>
      <TD className="text-center">{mark(editor, 'Editor')}</TD>
      <TD className="text-center">{mark(viewer, 'Viewer')}</TD>
    </TR>
  )
}

function MembersTab({
  state,
  retry,
  members,
  setMembers,
}: {
  state: MockState
  retry: () => void
  members: Member[]
  setMembers: React.Dispatch<React.SetStateAction<Member[]>>
}) {
  const [inviteOpen, setInviteOpen] = useState(false)
  const [removing, setRemoving] = useState<Member>()

  const visible = visibleMembers(members, state)
  const alone = visible.length <= 1
  const pendingCount = visible.filter((member) => member.status === 'pending').length

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <Card className="p-0 hover:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 pb-3">
          <div>
            <h2 className="text-base font-semibold">Team members</h2>
            <p className="text-sm text-muted-foreground">
              {visible.length} {visible.length === 1 ? 'person' : 'people'}
              {pendingCount > 0 && ` · ${pendingCount} pending ${pendingCount === 1 ? 'invite' : 'invites'}`}
            </p>
          </div>
          <Button onClick={() => setInviteOpen(true)} disabled={state === 'loading' || state === 'error'}>
            <Icon icon={UserPlus} /> Invite member
          </Button>
        </div>

        {state === 'loading' && (
          <ul aria-label="Loading members" aria-busy className="grid gap-3 border-t border-border p-5">
            {[0, 1, 2].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="grid flex-1 gap-1.5">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-56 max-w-full" />
                </div>
                <Skeleton className="h-8 w-32" />
              </li>
            ))}
          </ul>
        )}

        {state === 'error' && (
          <div className="grid gap-3 border-t border-border p-5">
            <Alert tone="danger" title="Could not load members">
              Check your connection and try again.
            </Alert>
            <div>
              <Button variant="outline" size="sm" onClick={retry}>
                Try again
              </Button>
            </div>
          </div>
        )}

        {(state === 'ready' || state === 'empty') && (
          <>
            <ul aria-label="Workspace members" className="divide-y divide-border border-t border-border px-5">
              {visible.map((member) => (
                <MemberRow
                  key={member.id}
                  name={member.name}
                  email={member.email}
                  role={member.role}
                  pending={member.status === 'pending'}
                  isYou={member.role === 'owner'}
                  onRoleChange={
                    member.role === 'owner'
                      ? undefined
                      : (role) => {
                          setMembers((items) => items.map((item) => (item.id === member.id ? { ...item, role } : item)))
                          toast.success(`${member.name} is now ${role === 'editor' ? 'an Editor' : 'a Viewer'}`)
                        }
                  }
                  onRemove={member.role === 'owner' ? undefined : () => setRemoving(member)}
                />
              ))}
            </ul>
            {alone && (
              <EmptyState
                title="It's just you for now"
                description="Invite classmates or teaching assistants to read or edit this workspace."
                action={
                  <Button variant="soft" onClick={() => setInviteOpen(true)}>
                    <Icon icon={Users} /> Invite your first member
                  </Button>
                }
              />
            )}
          </>
        )}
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

      <InviteMemberDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        existingEmails={visible.map((member) => member.email.toLowerCase())}
        onInvite={({ email, role }) => {
          setMembers((items) => [
            ...items,
            { id: `m${Date.now()}`, name: email.split('@')[0] ?? email, email, role, status: 'pending' },
          ])
          toast.success(`Invite sent to ${email}`)
        }}
      />

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(open) => {
          if (!open) setRemoving(undefined)
        }}
        title={removing?.status === 'pending' ? 'Cancel this invite?' : 'Remove this member?'}
        description={
          removing?.status === 'pending'
            ? `${removing.email} will no longer be able to join with the invite link.`
            : `${removing?.name ?? 'This person'} will lose access to the workspace immediately.`
        }
        confirmLabel={removing?.status === 'pending' ? 'Cancel invite' : 'Remove member'}
        destructive
        onConfirm={() => {
          if (!removing) return
          setMembers((items) => items.filter((item) => item.id !== removing.id))
          toast.success(removing.status === 'pending' ? 'Invite cancelled' : 'Member removed')
        }}
      />
    </div>
  )
}

export function WorkspaceSettingsPage({ tab }: { tab: SettingsTab }) {
  const { state, retry } = useMockState()
  const navigate = useNavigate()
  const { search } = useLocation()
  // Members live here so the count in the tab and the list stay in sync when switching tabs.
  const [members, setMembers] = useState<Member[]>(initialMembers)
  // Saved baseline and the unsaved draft live here so switching tabs keeps both.
  const [saved, setSaved] = useState<Profile>({ name: workspaceInfo.name, description: workspaceInfo.description })
  const [draft, setDraft] = useState<Profile>(saved)

  return (
    <div className="mx-auto grid max-w-[900px] grid-cols-[minmax(0,1fr)] gap-6 p-4 sm:p-8">
      <PageHeader
        title="Settings"
        description="Manage this workspace and who can use it."
        actions={
          <Button variant="outline" asChild>
            <Link to="/workspace/new">
              <Icon icon={Plus} /> New workspace
            </Link>
          </Button>
        }
      />
      <Tabs value={tab} onValueChange={(value) => navigate(`/workspace/settings/${value}${search}`)}>
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="members">
            Members{' '}
            <Badge tone="info" className="ml-1 h-5">
              {visibleMembers(members, state).length}
            </Badge>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="mt-6">
          <GeneralTab state={state} retry={retry} saved={saved} setSaved={setSaved} draft={draft} setDraft={setDraft} />
        </TabsContent>
        <TabsContent value="members" className="mt-6">
          <MembersTab state={state} retry={retry} members={members} setMembers={setMembers} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
