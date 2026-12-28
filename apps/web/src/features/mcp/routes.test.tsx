import { fireEvent, render, screen, within } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mcpRoutes } from './routes'

const renderAt = (url = '/mcp') =>
  render(
    <RouterProvider router={createMemoryRouter([{ path: '/', children: mcpRoutes }], { initialEntries: [url] })} />,
  )

describe('MCP screens', () => {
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

  it('lists clients with logos, split into connected and available', () => {
    renderAt()
    const connected = within(screen.getByRole('region', { name: 'Connected' }))
    expect(connected.getByText('Claude Desktop')).toBeInTheDocument()
    expect(connected.getByText('2 tokens')).toBeInTheDocument()
    expect(connected.getByRole('img', { name: 'Claude Desktop logo' })).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Available' })).getByText('VS Code')).toBeInTheDocument()
  })

  it('searches and filters to connected clients', () => {
    renderAt()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search MCP clients' }), { target: { value: 'cursor' } })
    expect(screen.getByText('Cursor')).toBeInTheDocument()
    expect(screen.queryByText('VS Code')).not.toBeInTheDocument()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search MCP clients' }), { target: { value: 'zzz' } })
    expect(screen.getByText('No clients match')).toBeInTheDocument()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search MCP clients' }), { target: { value: '' } })
    fireEvent.click(screen.getByRole('tab', { name: 'Connected' }))
    expect(screen.queryByText('VS Code')).not.toBeInTheDocument()
    expect(screen.getByText('Claude Desktop')).toBeInTheDocument()
  })

  it('opens a client and shows its tokens', () => {
    renderAt()
    fireEvent.click(screen.getByRole('link', { name: /Cursor/ }))
    expect(screen.getByRole('heading', { level: 1, name: 'Cursor' })).toBeInTheDocument()
    expect(screen.getByText('Desktop')).toBeInTheDocument()
    expect(screen.getByText('Study group bot')).toBeInTheDocument()
    expect(screen.getByText(/Yesterday · Expires in 12 days/)).toBeInTheDocument()
  })

  it('creates a token whose secret is shown once, and the list reflects it', () => {
    renderAt('/mcp/vscode')
    expect(screen.getByText('No tokens yet')).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: /Create token/ })[0])
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).queryByText('write_page')).not.toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('radio', { name: /Read and write/ }))
    expect(within(dialog).getByText('write_page')).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create token' }))
    expect(within(dialog).getByText('Enter a name so you can recognise this token later')).toBeInTheDocument()
    fireEvent.change(within(dialog).getByRole('textbox', { name: 'Name' }), { target: { value: 'Work laptop' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create token' }))

    const result = within(screen.getByRole('dialog'))
    fireEvent.click(result.getByRole('button', { name: 'Reveal secret' }))
    expect(result.getByLabelText('Work laptop value').textContent).toMatch(/^kpa_mcp_live_/)
    fireEvent.click(result.getByRole('button', { name: 'Hide secret' }))
    expect(result.getByText(/cannot be revealed again/)).toBeInTheDocument()
    fireEvent.click(result.getByRole('button', { name: 'Done' }))
    expect(screen.getByText('Work laptop')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: /MCP/ }))
    expect(within(screen.getByRole('region', { name: 'Connected' })).getByText('VS Code')).toBeInTheDocument()
  })

  it('revokes a token after confirmation', () => {
    renderAt('/mcp/cursor')
    fireEvent.click(screen.getAllByRole('button', { name: 'Revoke' })[0])
    fireEvent.click(screen.getByRole('button', { name: 'Revoke token' }))
    expect(screen.queryByText('Desktop')).not.toBeInTheDocument()
    expect(screen.getByText('Token “Desktop” was revoked.')).toBeInTheDocument()
  })

  it('shows what each kind of token may call on the permissions tab', () => {
    renderAt('/mcp/cursor')
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Permissions' }), { button: 0 })
    const table = within(screen.getByRole('table', { name: 'Tool permissions' }))
    expect(table.getByText('write_page')).toBeInTheDocument()
    expect(table.getAllByText('Allowed')).toHaveLength(3 + 6)
  })

  it('handles an unknown client', () => {
    renderAt('/mcp/nope')
    expect(screen.getByText('Client not found')).toBeInTheDocument()
  })

  it.each([
    ['/mcp?state=empty', 'No MCP clients yet', null],
    ['/mcp?state=loading', null, 'Loading clients'],
    ['/mcp?state=error', 'Could not load MCP clients', null],
    ['/mcp/cursor?state=empty', 'No tokens yet', null],
    ['/mcp/cursor?state=loading', null, 'Loading tokens'],
    ['/mcp/cursor?state=error', 'Could not load tokens', null],
  ])('renders %s', (url, text, loading) => {
    renderAt(url)
    if (text) expect(screen.getByText(text)).toBeInTheDocument()
    if (loading) expect(screen.getByRole('status', { name: loading })).toBeInTheDocument()
    expect(screen.queryByText('Study group bot')).not.toBeInTheDocument()
  })
})
