import { describe, expect, it } from 'vitest'
import {
  backlinksTo,
  createWikiDocument,
  createWikiFolder,
  getWikiFolders,
  getWikiDocuments,
  linkedDocuments,
  saveWikiDocument,
  wikilinkTitles,
} from './wiki'

describe('wiki mock navigation and revisions', () => {
  it('resolves links case-insensitively and derives backlinks', () => {
    const pages = getWikiDocuments()
    const page = pages.find((item) => item.id === 'overfitting')!
    expect(linkedDocuments(page, pages).map((item) => item.id)).toContain('regularization')
    expect(backlinksTo(page, pages).map((item) => item.id)).toContain('index')
    expect(wikilinkTitles('[[One]] and [[Two]]')).toEqual(['One', 'Two'])
    expect(wikilinkTitles('`[[Example]]`\n```md\n[[Code]]\n```\n[[Real page]]')).toEqual(['Real page'])
  })
  it('saves a revision and restores old text without deleting history', () => {
    const before = getWikiDocuments().find((item) => item.id === 'overfitting')!
    saveWikiDocument(before.id, '## Updated\n\n[[Dropout]]')
    const after = getWikiDocuments().find((item) => item.id === before.id)!
    expect(after.content).toContain('Updated')
    expect(after.revisions).toHaveLength(before.revisions.length + 1)
    expect(linkedDocuments(after, getWikiDocuments()).map((item) => item.id)).toEqual(['dropout'])
    saveWikiDocument(before.id, before.content, 'Restore previous revision')
    const restored = getWikiDocuments().find((item) => item.id === before.id)!
    expect(restored.content).toBe(before.content)
    expect(restored.revisions).toHaveLength(before.revisions.length + 2)
    expect(restored.revisions[0].summary).toBe('Restore previous revision')
  })
})

describe('wiki workspace creation', () => {
  it('creates an empty folder and a page with readable content and initial revision', () => {
    const before = getWikiDocuments().length
    const folder = createWikiFolder('  Research drafts  ')
    expect(getWikiFolders()).toContainEqual(folder)
    expect(folder.title).toBe('Research drafts')
    const page = createWikiDocument('  New concept  ', folder.id)
    expect(getWikiDocuments()).toHaveLength(before + 1)
    expect(page).toMatchObject({ title: 'New concept', folderId: folder.id, kind: 'concept' })
    expect(page.revisions).toHaveLength(1)
    expect(page.revisions[0].content).toBe(page.content)
    saveWikiDocument(page.id, '## Saved draft')
    expect(getWikiDocuments().find((item) => item.id === page.id)?.folderId).toBe(folder.id)
  })
  it('rejects blank, oversized, duplicate names and missing folders without changing the store', () => {
    const beforePages = getWikiDocuments()
    const beforeFolders = getWikiFolders()
    expect(() => createWikiFolder('  ')).toThrow()
    expect(() => createWikiFolder('x'.repeat(101))).toThrow()
    expect(() => createWikiFolder('concepts')).toThrow('already exists')
    expect(() => createWikiDocument('  ', 'concept')).toThrow()
    expect(() => createWikiDocument('overfitting', 'concept')).toThrow('already exists')
    expect(() => createWikiDocument('Valid name', 'missing')).toThrow('existing folder')
    expect(getWikiDocuments()).toBe(beforePages)
    expect(getWikiFolders()).toBe(beforeFolders)
  })
})
