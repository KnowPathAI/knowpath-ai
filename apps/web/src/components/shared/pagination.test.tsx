import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Pagination } from './pagination'

describe('Pagination', () => {
  it('shows an empty range and cannot navigate an empty collection', () => {
    render(<Pagination page={1} pageSize={10} total={0} onPageChange={vi.fn()} />)
    expect(screen.getByRole('status')).toHaveTextContent('0–0 of 0')
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
  })
  it('uses one-based pages and limits the last range to the total', () => {
    const change = vi.fn()
    render(<Pagination page={3} pageSize={10} total={23} onPageChange={change} />)
    expect(screen.getByRole('status')).toHaveTextContent('21–23 of 23')
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
    expect(change).toHaveBeenCalledWith(2)
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })
})
