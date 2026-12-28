import { ClipboardCheck, Layers, MessageSquareQuote, type LucideIcon } from 'lucide-react'
import type { StudyMode } from './StudySession'

// One colour and icon per kind of study item, used everywhere so the kinds are easy to tell apart.
export const STUDY_KINDS: Record<StudyMode, { label: string; icon: LucideIcon; chip: string; text: string }> = {
  cards: { label: 'Flashcards', icon: Layers, chip: 'bg-type-entity/15 text-type-entity', text: 'text-type-entity' },
  quiz: { label: 'Quiz', icon: ClipboardCheck, chip: 'bg-type-query/15 text-type-query', text: 'text-type-query' },
  explain: {
    label: 'Feynman',
    icon: MessageSquareQuote,
    chip: 'bg-type-concept/15 text-type-concept',
    text: 'text-type-concept',
  },
}

export function timeAgo(at: number) {
  const minutes = Math.max(1, Math.round((Date.now() - at) / 60_000))
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  return days === 1 ? 'Yesterday' : `${days} days ago`
}
