import type { PageKind } from '@/types/kb'

export const KIND_LABEL: Record<PageKind, string> = {
  overview: 'Overview',
  concept: 'Concepts',
  entity: 'Entities',
  source: 'Sources',
  query: 'Queries',
}

export const KIND_ORDER: PageKind[] = ['overview', 'concept', 'entity', 'source', 'query']
