import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { SourcePage } from './SourcePage'

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/qa/source/:docId" element={<SourcePage />} />
      </Routes>
    </MemoryRouter>,
  )

describe('SourcePage', () => {
  it('shows the whole document with the cited chunk highlighted', () => {
    renderAt('/qa/source/d1?chunk=d1-c2')
    expect(screen.getByRole('heading', { level: 1, name: 'textbook-ch4-regularization.pdf' })).toBeInTheDocument()
    const cited = document.querySelector('[aria-current="true"]')
    expect(cited).toHaveAttribute('data-chunk-id', 'd1-c2')
    expect(screen.getByText('Cited passage')).toBeInTheDocument()
  })

  it('handles an unknown document', () => {
    renderAt('/qa/source/zzz')
    expect(screen.getByText('Source not found')).toBeInTheDocument()
  })
})
