import { describe, it, expect } from 'vitest'
import { matches } from './library'
import { samples, wikiPages } from '@/mocks/sources'
describe('source search', () => {
  it('ignores case and surrounding whitespace', () => {
    expect(samples.filter((item) => matches(item, '  BINary  ')).map((item) => item.id)).toEqual(['1'])
  })
  it('finds excerpts across source and wiki records', () => {
    expect([...samples, ...wikiPages].filter((item) => matches(item, 'B-tree')).map((item) => item.id)).toEqual([
      '2',
      'wiki2',
    ])
  })
  it('shows the full list for a blank query', () => {
    expect(samples.every((item) => matches(item, '  '))).toBe(true)
  })
})
