import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ActivityLogPage } from './ActivityLogPage'

const renderAt = (url = '/admin/activity') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <ActivityLogPage />
    </MemoryRouter>,
  )

const pick = (name: string, option: string) => {
  fireEvent.click(screen.getByRole('combobox', { name }))
  fireEvent.click(screen.getByRole('option', { name: option }))
}

describe('ActivityLogPage', () => {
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

  it('lists the last 7 days, newest first, 10 per page', () => {
    renderAt()
    const rows = within(screen.getByRole('table', { name: 'Activity log' })).getAllByRole('row')
    expect(rows).toHaveLength(1 + 10)
    expect(within(rows[1]).getByText('Change provider')).toBeInTheDocument()
    expect(screen.getByText('1–10 of 19')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('11–19 of 19')).toBeInTheDocument()
  })

  it('searches by email and filters by action and time range', () => {
    renderAt()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search by email' }), { target: { value: 'learner.x' } })
    expect(screen.getByText('1–2 of 2')).toBeInTheDocument()
    pick('Action', 'Failed sign in')
    expect(screen.getByText('1–2 of 2')).toBeInTheDocument()
    pick('Action', 'Create')
    expect(screen.getByText('No activity in this range')).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0])
    pick('Time range', 'Last 24 hours')
    expect(screen.getByText('1–10 of 11')).toBeInTheDocument()
  })

  it('opens the details of a row, with what changed and any error', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: /Show details: Change provider by admin@demo.example/ }))
    expect(screen.getByText('What changed')).toBeInTheDocument()
    expect(screen.getByText('on → off')).toBeInTheDocument()
    expect(screen.getByText('req-1007')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Hide details: Change provider/ }))
    expect(screen.queryByText('What changed')).not.toBeInTheDocument()

    fireEvent.click(screen.getAllByRole('button', { name: /Show details: Failed sign in/ })[0])
    expect(screen.getByText(/Wrong password \(3rd attempt/)).toBeInTheDocument()
  })

  it('refreshes with a short loading state', async () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))
    expect(screen.getByRole('status', { name: 'Loading activity log' })).toBeInTheDocument()
    expect(await screen.findByRole('table', { name: 'Activity log' }, { timeout: 2000 })).toBeInTheDocument()
  })

  it.each([
    ['empty', 'No activity in this range'],
    ['error', 'Could not load the activity log'],
  ])('renders the %s state', (state, text) => {
    renderAt(`/admin/activity?state=${state}`)
    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('renders the loading state', () => {
    renderAt('/admin/activity?state=loading')
    expect(screen.getByRole('status', { name: 'Loading activity log' })).toBeInTheDocument()
  })
})
