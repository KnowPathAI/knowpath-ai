import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DataTable } from './data-table'

const rows = [
  { id: '1', name: 'Lecture' },
  { id: '2', name: 'Notes' },
]
const columns = [{ id: 'name', header: 'Name', cell: (row: (typeof rows)[number]) => row.name, sortable: true }]
describe('DataTable', () => {
  it('preserves selections from other pages when selecting the visible page', () => {
    const change = vi.fn()
    render(
      <DataTable
        label="Sources"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        selectedIds={['other']}
        onSelectionChange={change}
      />,
    )
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select all rows on this page' }))
    expect(change).toHaveBeenCalledWith(['other', '1', '2'])
  })
  it('requests server sorting without rearranging supplied rows', () => {
    const change = vi.fn()
    render(
      <DataTable
        label="Sources"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        sort={{ id: 'name', direction: 'asc' }}
        onSortChange={change}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: /Name/ }))
    expect(change).toHaveBeenCalledWith({ id: 'name', direction: 'desc' })
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'ascending')
  })
})
