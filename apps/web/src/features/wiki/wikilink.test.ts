import { expect, it } from 'vitest'
import { insertWikilink, wikilinkAt } from './wikilink'

it('finds an unfinished wikilink at the caret and preserves text after it', () => {
  const content = 'See [[Reg and more'
  const range = wikilinkAt(content, 9)!
  expect(range.query).toBe('Reg')
  expect(insertWikilink(content, range, 'Regularization')).toEqual({
    content: 'See [[Regularization]] and more',
    cursor: 22,
  })
  expect(wikilinkAt('[[Done]]', 8)).toBeNull()
  expect(wikilinkAt('[[No\nlink', 10)).toBeNull()
})
it('replaces existing closing brackets instead of duplicating them', () => {
  expect(insertWikilink('[[Reg]]', { start: 0, end: 5 }, 'Regularization').content).toBe('[[Regularization]]')
})
