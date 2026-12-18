import { describe, expect, it } from 'vitest'
import { selectFiles } from './file-selection'

describe('selectFiles', () => {
  it('applies the same type, size and count limits to picked and dropped files', () => {
    const files = [
      new File(['a'], 'lecture.PDF', { type: 'application/pdf' }),
      new File(['large'], 'large.pdf'),
      new File(['x'], 'script.exe'),
      new File(['b'], 'other.pdf'),
    ]
    const result = selectFiles(files, { accept: '.pdf,image/*', maxBytes: 2, maxFiles: 1 })
    expect(result.accepted.map((file) => file.name)).toEqual(['lecture.PDF'])
    expect(result.rejected.map((entry) => entry.reason)).toEqual([
      'File exceeds the size limit.',
      'File type is not supported.',
      'Too many files selected.',
    ])
  })
  it('accepts MIME wildcards and exact MIME types', () => {
    expect(
      selectFiles([new File(['x'], 'photo', { type: 'image/png' }), new File(['x'], 'notes', { type: 'text/plain' })], {
        accept: 'image/*,text/plain',
      }).accepted,
    ).toHaveLength(2)
  })
})
