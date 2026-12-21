import { useSyncExternalStore } from 'react'
import { KIND_LABEL, KIND_ORDER } from '@/lib/kinds'
import type { PageKind } from '@/types/kb'

export type WikiRevision = {
  id: string
  author: string
  origin: 'Learner' | 'AI' | 'External agent'
  date: string
  summary: string
  content: string
}
export type WikiDocument = {
  id: string
  title: string
  kind: PageKind
  content: string
  folderId?: string
  revisions: WikiRevision[]
}

const seeds: { id: string; title: string; kind: PageKind; content: string }[] = [
  {
    id: 'overfitting',
    title: 'Overfitting',
    kind: 'concept',
    content:
      '## When a model memorizes\n\n**Overfitting** happens when a model learns noise in the training set instead of patterns that generalize.\n\n- Training loss is low, but validation loss rises.\n- Use [[Regularization]] and [[Cross-validation]] to check generalization.\n\n## Objective\n\nThe regularized loss is $L = L_{data} + \\lambda \\lVert w \\rVert_2^2$.\n\n## Evidence\n\nSee [[Machine Learning Notes]] for the worked example.',
  },
  {
    id: 'regularization',
    title: 'Regularization',
    kind: 'concept',
    content:
      '## Keep the model simple\n\nRegularization penalizes complexity to reduce [[Overfitting]].\n\n- L1 encourages sparse weights.\n- L2 shrinks weights smoothly.\n\nCompare results with [[Cross-validation]].',
  },
  {
    id: 'cross-validation',
    title: 'Cross-validation',
    kind: 'concept',
    content:
      '## Evaluate generalization\n\nSplit training data into folds. Fit on the remaining folds and evaluate on the held-out fold.\n\nKeep the test set untouched. See [[Overfitting]] and [[Train-test Split]].',
  },
  {
    id: 'train-test',
    title: 'Train-test Split',
    kind: 'concept',
    content:
      '## A held-out test\n\nUse **80% training and 20% testing** in this illustrative experiment.\n\nCompare with [[Machine Learning Notes]].',
  },
  {
    id: 'notes',
    title: 'Machine Learning Notes',
    kind: 'source',
    content:
      '## Source excerpt\n\nIn experiment A, the split is **70% training and 30% testing**. The experiment label must be checked against [[Train-test Split]].\n\nThis source supports [[Overfitting]] and [[Regularization]].',
  },
  {
    id: 'index',
    title: 'Learning index',
    kind: 'overview',
    content:
      '## Start here\n\n- [[Overfitting]]\n- [[Regularization]]\n- [[Cross-validation]]\n\nAI update: added the evaluation links from [[Machine Learning Notes]].',
  },
  {
    id: 'dropout',
    title: 'Dropout',
    kind: 'entity',
    content:
      '## Randomly drop units\n\nDropout reduces co-adaptation. These notes were last reviewed in 2024. Recheck the recommended rate against a current source.\n\nRelated: [[Regularization]].',
  },
  {
    id: 'bias-variance',
    title: 'Bias–variance tradeoff',
    kind: 'concept',
    content:
      '## Balance model error\n\nA standalone draft about underfitting and variance. Add links to connect it to the rest of the wiki.\n\nA related concept, [[Early stopping]], does not have a page yet.',
  },
]

function initialDocuments(): WikiDocument[] {
  return seeds.map((page) => ({
    ...page,
    revisions: [
      {
        id: `${page.id}-r3`,
        author: 'Hai Dang',
        origin: 'Learner',
        date: '2026-12-17T09:30:00+07:00',
        summary: 'Clarify explanation and related pages',
        content: page.content,
      },
      {
        id: `${page.id}-r2`,
        author: 'Wiki agent',
        origin: 'AI',
        date: '2026-12-16T14:20:00+07:00',
        summary: 'Update from Machine Learning Notes',
        content:
          page.content.replace('## Evidence', '## Source notes') + '\n\nDraft generated from the source excerpt.',
      },
      {
        id: `${page.id}-r1`,
        author: 'MCP editor',
        origin: 'External agent',
        date: '2026-12-15T10:00:00+07:00',
        summary: 'Create initial draft',
        content: `## Initial draft\n\n${page.title} needs a source-backed explanation.`,
      },
    ],
  }))
}

export type WikiFolder = { id: string; title: string }
let folders: WikiFolder[] = KIND_ORDER.map((kind) => ({ id: kind, title: KIND_LABEL[kind] }))
let documents = initialDocuments()
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
export const getWikiDocuments = () => documents
export const useWikiDocuments = () => useSyncExternalStore(subscribe, getWikiDocuments)

export const getWikiFolders = () => folders
export const useWikiFolders = () => useSyncExternalStore(subscribe, getWikiFolders)

function validateTitle(title: string) {
  const value = title.trim()
  if (!value || value.length > 100) throw new Error('Enter a name between 1 and 100 characters.')
  return value
}

export function createWikiFolder(title: string) {
  const name = validateTitle(title)
  if (folders.some((folder) => folder.title.toLowerCase() === name.toLowerCase()))
    throw new Error('A folder with this name already exists.')
  const folder = { id: crypto.randomUUID(), title: name }
  folders = [...folders, folder]
  listeners.forEach((listener) => listener())
  return folder
}

export function createWikiDocument(title: string, folderId: string) {
  const name = validateTitle(title)
  if (!folders.some((folder) => folder.id === folderId)) throw new Error('Choose an existing folder.')
  // Wikilinks resolve globally by title, so duplicate titles would make navigation ambiguous.
  if (documents.some((page) => page.title.toLowerCase() === name.toLowerCase()))
    throw new Error('A page with this name already exists.')
  const kind = KIND_ORDER.find((kind) => kind === folderId) ?? 'concept'
  const content = `## ${name}\n\nStart writing here.`
  const page: WikiDocument = {
    id: crypto.randomUUID(),
    title: name,
    kind,
    folderId,
    content,
    revisions: [
      {
        id: crypto.randomUUID(),
        author: 'Hai Dang',
        origin: 'Learner',
        date: new Date().toISOString(),
        summary: 'Create page',
        content,
      },
    ],
  }
  documents = [...documents, page]
  listeners.forEach((listener) => listener())
  return page
}

export function saveWikiDocument(id: string, content: string, summary = 'Edit Markdown content') {
  const revision: WikiRevision = {
    id: crypto.randomUUID(),
    author: 'Hai Dang',
    origin: 'Learner',
    date: new Date().toISOString(),
    summary,
    content,
  }
  documents = documents.map((page) =>
    page.id === id ? { ...page, content, revisions: [revision, ...page.revisions] } : page,
  )
  listeners.forEach((listener) => listener())
  return revision
}

export const wikiHref = (path: string, id: string) => `${path}?page=${encodeURIComponent(id)}`
export const wikilinkTitles = (content: string) => {
  const prose = content
    .split(/(```[\s\S]*?```|`[^`\n]*`)/g)
    .filter((_, index) => index % 2 === 0)
    .join('')
  return [...prose.matchAll(/\[\[([^\]\n]+)\]\]/g)].map((match) => match[1])
}
export function linkedDocuments(page: WikiDocument, pages: WikiDocument[]) {
  const titles = new Set(wikilinkTitles(page.content).map((title) => title.toLowerCase()))
  return pages.filter((candidate) => titles.has(candidate.title.toLowerCase()))
}
export function backlinksTo(page: WikiDocument, pages: WikiDocument[]) {
  return pages.filter(
    (candidate) =>
      candidate.id !== page.id && linkedDocuments(candidate, pages).some((target) => target.id === page.id),
  )
}

export type LintKind = 'Contradiction' | 'Outdated' | 'Orphan' | 'Missing page'
export type LintIssue = {
  id: string
  kind: LintKind
  pageId: string
  relatedId?: string
  severity: 'High' | 'Medium' | 'Low'
  title: string
  evidence: string
  suggestion: string
}
export const lintIssues: LintIssue[] = [
  {
    id: 'split',
    kind: 'Contradiction',
    pageId: 'train-test',
    relatedId: 'notes',
    severity: 'High',
    title: 'Two different experiment splits',
    evidence: 'Train-test Split says 80/20; Machine Learning Notes says 70/30.',
    suggestion: 'Check whether both excerpts describe experiment A, then align or label the claims.',
  },
  {
    id: 'rate',
    kind: 'Outdated',
    pageId: 'dropout',
    severity: 'Medium',
    title: 'Dropout guidance needs review',
    evidence: 'The draft was last reviewed in 2024 and has no current supporting source.',
    suggestion: 'Attach a current source and review the suggested dropout rate.',
  },
  {
    id: 'isolated',
    kind: 'Orphan',
    pageId: 'bias-variance',
    severity: 'Low',
    title: 'No incoming wikilinks',
    evidence: 'No other page mentions Bias–variance tradeoff.',
    suggestion: 'Add a link from the learning index or a relevant concept page.',
  },
  {
    id: 'missing',
    kind: 'Missing page',
    pageId: 'bias-variance',
    severity: 'Low',
    title: 'Early stopping has no page',
    evidence: 'The wikilink [[Early stopping]] has no matching page.',
    suggestion: 'Create the missing page or link to an existing concept.',
  },
]
