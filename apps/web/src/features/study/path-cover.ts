import { BookOpen, Brain, ClipboardCheck, Layers, Map, type LucideIcon } from 'lucide-react'
import type { PathKind } from '@/mocks/study'

export const COVER: Record<PathKind, { bg: string; icon: LucideIcon }> = {
  concept: { bg: 'bg-type-concept', icon: Brain },
  entity: { bg: 'bg-type-entity', icon: Layers },
  source: { bg: 'bg-type-other', icon: BookOpen },
  query: { bg: 'bg-type-query', icon: ClipboardCheck },
  overview: { bg: 'bg-type-other', icon: Map },
}

export function pathIcon(kind: PathKind) {
  return COVER[kind].icon
}
