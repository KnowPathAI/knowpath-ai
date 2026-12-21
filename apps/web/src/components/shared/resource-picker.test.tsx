import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ResourcePicker } from './resource-picker'

const resources = [
  { id: 'a', title: 'Alpha' },
  { id: 'b', title: 'Beta' },
  { id: 'c', title: 'Gamma', disabled: true },
]
describe('ResourcePicker', () => {
  it('preserves hidden selections and respects the selection limit in bulk actions', () => {
    const change = vi.fn()
    render(<ResourcePicker resources={resources} selectedIds={['other']} maxSelected={2} onSelectionChange={change} />)
    fireEvent.click(screen.getByRole('button', { name: 'Select visible' }))
    expect(change).toHaveBeenCalledWith(['other', 'a'])
  })
  it('allows deselection at the limit and prevents selecting another resource', () => {
    const change = vi.fn()
    render(<ResourcePicker resources={resources} selectedIds={['a']} maxSelected={1} onSelectionChange={change} />)
    expect(screen.getByRole('checkbox', { name: 'Beta' })).toBeDisabled()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Alpha' }))
    expect(change).toHaveBeenCalledWith([])
  })
})
