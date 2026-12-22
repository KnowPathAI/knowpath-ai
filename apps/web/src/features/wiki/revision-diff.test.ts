import { expect, it } from 'vitest'
import { revisionDiff } from './revision-diff'

it('marks inserted and removed lines while preserving common ends', () => {
  expect(revisionDiff('Heading\nold\nend', 'Heading\nnew\nextra\nend')).toEqual([
    { before: 'Heading', after: 'Heading', kind: 'same' },
    { before: 'old', kind: 'removed' },
    { after: 'new', kind: 'added' },
    { after: 'extra', kind: 'added' },
    { before: 'end', after: 'end', kind: 'same' },
  ])
})
it('does not repeat lines for identical content or a pure insertion', () => {
  expect(revisionDiff('same', 'same')).toEqual([{ before: 'same', after: 'same', kind: 'same' }])
  expect(revisionDiff('first', 'first\nsecond')).toHaveLength(2)
})
