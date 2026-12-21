import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { RangeTabs } from './range-tabs'

describe('RangeTabs', () => {
  it('marks the active option and reports clicks', () => {
    const onChange = vi.fn()
    render(<RangeTabs value="30d" onChange={onChange} options={['7d', '30d', '90d']} />)
    expect(screen.getByRole('tab', { name: '30d' })).toHaveAttribute('aria-selected', 'true')
    fireEvent.click(screen.getByRole('tab', { name: '7d' }))
    expect(onChange).toHaveBeenCalledWith('7d')
  })
})
