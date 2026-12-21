import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { McpTokensPage } from './McpTokensPage'

const renderAt = (url = '/mcp') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <McpTokensPage />
    </MemoryRouter>,
  )

describe('McpTokensPage', () => {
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

  it('lists tokens with scope and last used', () => {
    renderAt()
    expect(screen.getByText('Claude Desktop (laptop)')).toBeInTheDocument()
    expect(screen.getAllByText('Read only').length).toBeGreaterThan(0)
    expect(screen.getByText(/2 hours ago · Expires in 62 days/)).toBeInTheDocument()
  })

  it('previews the tools a scope can call and shows the secret only once', () => {
    renderAt()
    fireEvent.click(screen.getAllByRole('button', { name: /Create token/ })[0])
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).queryByText('write_page')).not.toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('radio', { name: /Read and write/ }))
    expect(within(dialog).getByText('write_page')).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Create token' }))
    expect(within(dialog).getByText('Enter a name so you can recognise this token later')).toBeInTheDocument()
    fireEvent.change(within(dialog).getByRole('textbox', { name: 'Name' }), { target: { value: 'Notebook bot' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create token' }))

    const result = within(screen.getByRole('dialog'))
    fireEvent.click(result.getByRole('button', { name: 'Reveal secret' }))
    expect(result.getByLabelText('Notebook bot value').textContent).toMatch(/^kpa_mcp_live_/)
    fireEvent.click(result.getByRole('button', { name: 'Hide secret' }))
    expect(result.getByText(/cannot be revealed again/)).toBeInTheDocument()
    fireEvent.click(result.getByRole('button', { name: 'Done' }))
    expect(screen.getByText('Notebook bot')).toBeInTheDocument()
  })

  it('revokes a token after confirmation', () => {
    renderAt()
    fireEvent.click(screen.getAllByRole('button', { name: 'Revoke' })[1])
    fireEvent.click(screen.getByRole('button', { name: 'Revoke token' }))
    expect(screen.queryByText('Cursor')).not.toBeInTheDocument()
    expect(screen.getByText('Token “Cursor” was revoked.')).toBeInTheDocument()
  })

  it.each([
    ['empty', 'No tokens yet'],
    ['loading', null],
    ['error', 'Could not load tokens'],
  ])('renders the %s state from the URL', (state, text) => {
    renderAt(`/mcp?state=${state}`)
    if (text) expect(screen.getByText(text)).toBeInTheDocument()
    else expect(screen.getByRole('status', { name: 'Loading tokens' })).toBeInTheDocument()
    expect(screen.queryByText('Claude Desktop (laptop)')).not.toBeInTheDocument()
  })
})
