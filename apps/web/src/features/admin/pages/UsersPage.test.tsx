import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { UsersPage } from './UsersPage'

const renderAt = (url = '/admin/users') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <UsersPage />
    </MemoryRouter>,
  )

describe('UsersPage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
  })

  it('pages through users five at a time', () => {
    renderAt()
    expect(screen.getByText('1–5 of 12')).toBeInTheDocument()
    expect(screen.queryByText('Hồ Thanh Tâm')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('6–10 of 12')).toBeInTheDocument()
    expect(screen.getByText('Hồ Thanh Tâm')).toBeInTheDocument()
  })

  it('searches and shows an empty result', () => {
    renderAt()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search users' }), { target: { value: 'bao.pham' } })
    expect(screen.getByText('Phạm Quốc Bảo')).toBeInTheDocument()
    expect(screen.queryByText('Lê Thu Hà')).not.toBeInTheDocument()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search users' }), { target: { value: 'nobody' } })
    expect(screen.getByText('No results')).toBeInTheDocument()
  })

  it('suspends, restores and deletes an account', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Suspend Lê Thu Hà' }))
    expect(screen.getByText('Lê Thu Hà was suspended.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Restore Lê Thu Hà' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Delete Lê Thu Hà' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }))
    expect(screen.queryByRole('button', { name: 'Restore Lê Thu Hà' })).not.toBeInTheDocument()
    expect(screen.getByText('Lê Thu Hà was deleted.')).toBeInTheDocument()
  })

  it.each([
    ['empty', 'No results'],
    ['loading', null],
    ['error', 'Could not load data'],
  ])('renders the %s state from the URL', (state, text) => {
    renderAt(`/admin/users?state=${state}`)
    if (text) expect(screen.getByText(text)).toBeInTheDocument()
    else expect(screen.getByRole('status', { name: 'Loading Users' })).toBeInTheDocument()
    expect(screen.queryByText('Phạm Quốc Bảo')).not.toBeInTheDocument()
  })
})
