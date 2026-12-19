import { describe, expect, it } from 'vitest'
import { backlinksTo, getWikiDocuments, linkedDocuments, saveWikiDocument, wikilinkTitles } from './wiki'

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
