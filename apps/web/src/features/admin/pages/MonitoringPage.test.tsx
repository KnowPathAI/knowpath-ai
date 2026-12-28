import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { MonitoringPage } from './MonitoringPage'

const renderAt = (url = '/admin/monitoring') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <MonitoringPage />
    </MemoryRouter>,
  )

describe('MonitoringPage', () => {
  it('shows all six groups of metrics', () => {
    renderAt()
    for (const label of ['Questions', 'Latency p95', 'Tokens', 'LLM cost'])
      expect(screen.getByText(label)).toBeInTheDocument()
    expect(screen.getByText('LLM latency')).toBeInTheDocument()
    expect(screen.getByText('Token usage')).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Service health' })).toBeInTheDocument()
    expect(screen.getByText('Down')).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Background jobs' })).toBeInTheDocument()
    expect(screen.getByText('1 failed')).toBeInTheDocument()
    expect(screen.getByText('Citation correctness')).toBeInTheDocument()
    expect(screen.getByText('Below target')).toBeInTheDocument()
  })

  it('changes the numbers with the time range', () => {
    renderAt()
    const before = screen.getByText('Questions').parentElement?.textContent
    fireEvent.click(screen.getByRole('tab', { name: '24h' }))
    expect(screen.getByRole('tab', { name: '24h' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Questions').parentElement?.textContent).not.toBe(before)
  })

  it.each([
    ['empty', 'No data for this period'],
    ['loading', null],
    ['error', 'Could not load monitoring data'],
  ])('renders the %s state from the URL', (state, text) => {
    renderAt(`/admin/monitoring?state=${state}`)
    if (text) expect(screen.getByText(text)).toBeInTheDocument()
    else expect(screen.getByRole('status', { name: 'Loading monitoring' })).toBeInTheDocument()
    expect(screen.queryByText('LLM latency')).not.toBeInTheDocument()
  })
})
