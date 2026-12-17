import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Combobox } from './combobox'
import { MultiSelect } from './multi-select'

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta', disabled: true },
  { value: 'c', label: 'Charlie' },
]
describe('OptionPicker', () => {
  it('filters and selects using the keyboard while skipping disabled options', () => {
    const change = vi.fn()
    render(<Combobox label="Model" options={options} onChange={change} />)
    fireEvent.click(screen.getByRole('button', { name: 'Model' }))
    const input = screen.getByRole('combobox')
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(change).toHaveBeenCalledWith('c')
  })
  it('retains selections outside a search and toggles selected items', () => {
    const change = vi.fn()
    render(<MultiSelect label="Sources" options={options} value={['a']} onChange={change} />)
    fireEvent.click(screen.getByRole('button', { name: 'Sources' }))
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'char' } })
    fireEvent.click(screen.getByRole('option', { name: 'Charlie' }))
    expect(change).toHaveBeenCalledWith(['a', 'c'])
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })
})
