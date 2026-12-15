import {
  LayoutDashboard,
  Files,
  MessageSquare,
  BookOpen,
  Network,
  Route,
  ListChecks,
  Layers,
  Mic,
  Brain,
  ChartNoAxesCombined,
  Presentation,
  Bell,
  Settings,
} from 'lucide-react'
import { type TextKey } from '@/i18n'
export const navigationGroups: { title: TextKey; items: { key: TextKey; path: string; icon: typeof Files }[] }[] = [
  {
    title: 'workspace',
    items: [
      { key: 'overview', path: 'overview', icon: LayoutDashboard },
      { key: 'sources', path: 'sources', icon: Files },
      { key: 'chat', path: 'chat', icon: MessageSquare },
    ],
  },
  {
    title: 'knowledge',
    items: [
      { key: 'wiki', path: 'wiki', icon: BookOpen },
      { key: 'graph', path: 'graph', icon: Network },
    ],
  },
  {
    title: 'learning',
    items: [
      { key: 'paths', path: 'learn/paths', icon: Route },
      { key: 'quiz', path: 'learn/quiz', icon: ListChecks },
      { key: 'flashcards', path: 'learn/flashcards', icon: Layers },
      { key: 'feynman', path: 'learn/feynman', icon: Mic },
      { key: 'memory', path: 'learn/memory', icon: Brain },
      { key: 'progress', path: 'learn/progress', icon: ChartNoAxesCombined },
    ],
  },
  { title: 'create', items: [{ key: 'studio', path: 'studio', icon: Presentation }] },
  {
    title: 'manage',
    items: [
      { key: 'notifications', path: '/app/notifications', icon: Bell },
      { key: 'settings', path: '/app/settings/profile', icon: Settings },
    ],
  },
]
