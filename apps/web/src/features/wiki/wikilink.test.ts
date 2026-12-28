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

it('replaces the whole closed link when completing in the middle of its title', () => {
  const content = 'See [[Regularization]] and [[Overfitting]].'
  expect(insertWikilink(content, wikilinkAt(content, 9)!, 'Regularization')).toEqual({
    content,
    cursor: 22,
  })
})

it('keeps suffix text for an unclosed link and never consumes another link or line', () => {
  for (const suffix of [' and more', ' then [[Other]]', '\n[[Other]]', '\r\nOther]]']) {
    const content = `[[Reg${suffix}`
    expect(insertWikilink(content, wikilinkAt(content, 5)!, 'Regularization').content).toBe(
      `[[Regularization]]${suffix}`,
    )
  }
})
