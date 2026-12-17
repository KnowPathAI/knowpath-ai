import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, UserPlus, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Field } from '@/components/ui/field'
import { Skeleton } from '@/components/ui/skeleton'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { EmptyState } from '@/components/shared/empty-state'
import { MemberRow } from '@/components/shared/member-row'
import { PageHeader } from '@/components/shared/page-header'
import { SettingsSection } from '@/components/shared/settings-section'
import { useMockState } from '@/hooks/use-mock-state'
import { initialMembers, workspaceInfo, type Member } from '@/mocks/account-generation'
import { InviteMemberDialog } from '../InviteMemberDialog'

export function WorkspaceMembersPage() {
  const { state, retry } = useMockState()
  const [members, setMembers] = useState<Member[]>(initialMembers)
  const [name, setName] = useState(workspaceInfo.name)
  const [description, setDescription] = useState(workspaceInfo.description)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [removing, setRemoving] = useState<Member>()

  const visible = state === 'empty' ? members.filter((member) => member.role === 'owner') : members
  const alone = visible.length <= 1

  return (
    <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-8 p-4 sm:p-8">
      <PageHeader
        title="Workspace"
        description="Manage the workspace and the people who can use it."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/workspace/new">
                <Icon icon={Plus} /> New workspace
              </Link>
            </Button>
            <Button onClick={() => setInviteOpen(true)} disabled={state === 'loading' || state === 'error'}>
              <Icon icon={UserPlus} /> Invite member
            </Button>
          </>
        }
      />

      <SettingsSection title="General" description="Name and description appear in the workspace switcher.">
        <div className="grid gap-4 py-4 md:grid-cols-2">
          {state === 'loading' ? (
            <>
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </>
          ) : (
            <>
              <Field label="Name" htmlFor="ws-name">
                <Input id="ws-name" value={name} onChange={(event) => setName(event.target.value)} />
              </Field>
              <Field label="Description" htmlFor="ws-description">
                <Input
                  id="ws-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </Field>
            </>
          )}
        </div>
        <div className="flex justify-end py-3">
          <Button
            variant="outline"
            disabled={state === 'loading' || !name.trim()}
            onClick={() => toast.success('Workspace saved')}
          >
            Save changes
          </Button>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Members"
        description="Editors can change the wiki and generate content. Viewers can read only."
      >
        {state === 'loading' && (
          <ul aria-label="Loading members" aria-busy className="grid gap-3 py-4">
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
          <div className="grid gap-3 py-4">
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
            <ul aria-label="Workspace members" className="divide-y divide-border">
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
      </SettingsSection>

      <InviteMemberDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        existingEmails={members.map((member) => member.email.toLowerCase())}
        onInvite={({ email, role }) => {
          setMembers((items) => [
            ...items,
            {
              id: `m${Date.now()}`,
              name: email.split('@')[0] ?? email,
              email,
              role,
              status: 'pending',
            },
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
