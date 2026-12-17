import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FilePreview } from './file-preview'

describe('FilePreview', () => {
  it('does not embed or link executable URLs', () => {
    render(<FilePreview name="Unsafe" kind="pdf" src="javascript:alert(1)" />)
    expect(screen.queryByTitle(/PDF preview/)).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Download' })).not.toBeInTheDocument()
  })
  it('renders document text as text rather than markup', () => {
    const { container } = render(<FilePreview name="Notes" kind="text" text={'<script>alert(1)</script>'} />)
    expect(container.querySelector('script')).toBeNull()
    expect(screen.getByText('<script>alert(1)</script>')).toBeVisible()
  })
})
