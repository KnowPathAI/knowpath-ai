import { Clock3, UserMinus } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tooltip } from '@/components/ui/tooltip'

export type MemberRole = 'owner' | 'editor' | 'viewer'

// One workspace member: identity on the left, role and removal on the right. Data and callbacks come from props.
export function MemberRow({
  name,
  email,
  role,
  pending = false,
  isYou = false,
  onRoleChange,
  onRemove,
}: {
  name: string
  email: string
  role: MemberRole
  pending?: boolean
  isYou?: boolean
  onRoleChange?: (role: Exclude<MemberRole, 'owner'>) => void
  onRemove?: () => void
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
      <Avatar name={name} size="lg" />
      <div className="min-w-0 flex-1 basis-48">
        <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
          <span className="truncate">{name}</span>
          {isYou && <Badge tone="neutral">You</Badge>}
          {pending && (
            <Badge tone="warning" icon={Clock3}>
              Invite pending
            </Badge>
          )}
        </p>
        <p className="truncate text-xs text-muted-foreground">{email}</p>
      </div>
      <div className="flex items-center gap-2">
        {role === 'owner' || !onRoleChange ? (
          <Badge tone={role === 'owner' ? 'info' : 'neutral'} className="capitalize">
            {role}
          </Badge>
        ) : (
          <Select value={role} onValueChange={(next) => onRoleChange(next as Exclude<MemberRole, 'owner'>)}>
            <SelectTrigger aria-label={`Role for ${name}`} className="h-8 w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="editor">Editor</SelectItem>
              <SelectItem value="viewer">Viewer</SelectItem>
            </SelectContent>
          </Select>
        )}
        {onRemove && (
          <Tooltip label={pending ? 'Cancel invite' : 'Remove member'}>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`${pending ? 'Cancel invite for' : 'Remove'} ${name}`}
              onClick={onRemove}
            >
              <Icon icon={UserMinus} />
            </Button>
          </Tooltip>
        )}
      </div>
    </li>
  )
}
