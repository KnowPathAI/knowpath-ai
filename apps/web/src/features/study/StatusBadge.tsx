import { CheckCircle2, Circle, PlayCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Icon } from '@/components/ui/icon'
import type { PathStatus } from './path-state'

const STATUS = {
  'not-started': { label: 'Not started', tone: 'neutral', icon: Circle },
  'in-progress': { label: 'In progress', tone: 'info', icon: PlayCircle },
  completed: { label: 'Completed', tone: 'success', icon: CheckCircle2 },
} as const

export function StatusBadge({ status, className }: { status: PathStatus; className?: string }) {
  const item = STATUS[status]
  return (
    <Badge tone={item.tone} className={className}>
      <Icon icon={item.icon} className="size-3.5" />
      {item.label}
    </Badge>
  )
}
