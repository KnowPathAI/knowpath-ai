import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProvidersPage } from './ProvidersPage'

const renderAt = (url = '/admin') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <ProvidersPage />
    </MemoryRouter>,
  )

const names = () =>
  within(screen.getByRole('list', { name: 'Providers in fallback order' }))
    .getAllByRole('heading', { level: 3 })
    .map((h) => h.textContent)

describe('ProvidersPage', () => {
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

  it('changes the fallback order and the primary provider', () => {
    renderAt()
    expect(names()[0]).toBe('Ollama')
    fireEvent.click(screen.getByRole('button', { name: 'Move Amazon Bedrock up' }))
    expect(names().slice(0, 2)).toEqual(['Amazon Bedrock', 'Ollama'])
    expect(within(screen.getAllByRole('listitem')[0]).getByText('Primary')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('switch', { name: 'Enable Amazon Bedrock' }))
    expect(within(screen.getAllByRole('listitem')[1]).getByText('Primary')).toBeInTheDocument()
  })

  it('tests a connection and reports the result', async () => {
    renderAt()
    const bedrock = screen.getAllByRole('listitem')[1]
    fireEvent.click(within(bedrock).getByRole('button', { name: 'Test connection' }))
    expect(within(bedrock).getByRole('button', { name: 'Testing…' })).toBeDisabled()
    expect(await within(bedrock).findByText('Connected', undefined, { timeout: 2000 })).toBeInTheDocument()
    const ollama = screen.getAllByRole('listitem')[0]
    fireEvent.click(within(ollama).getByRole('button', { name: 'Test connection' }))
    expect(await within(ollama).findByText('Connection failed', undefined, { timeout: 2000 })).toBeInTheDocument()
  })

  it('edits a provider and validates required fields', () => {
    renderAt()
    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0])
    const dialog = screen.getByRole('dialog')
    fireEvent.change(within(dialog).getByRole('textbox', { name: 'Default model' }), { target: { value: '' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save provider' }))
    expect(within(dialog).getByText('Name and default model are required')).toBeInTheDocument()
    fireEvent.change(within(dialog).getByRole('textbox', { name: 'Default model' }), { target: { value: 'qwen3:14b' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save provider' }))
    expect(screen.getByText('qwen3:14b')).toBeInTheDocument()
  })

  it('edits a token limit on the quota tab and allows unlimited', () => {
    renderAt()
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Quota' }), { button: 0 })
    expect(screen.getByText('Limit reached')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Edit limit for Personal: minh' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Token limit' }), { target: { value: 'abc' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save limit' }))
    expect(screen.getByText(/whole number of tokens/)).toBeInTheDocument()
    fireEvent.change(screen.getByRole('textbox', { name: 'Token limit' }), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save limit' }))
    expect(screen.queryByText('Limit reached')).not.toBeInTheDocument()
  })

  it.each([
    ['empty', 'No providers configured'],
    ['loading', null],
    ['error', 'Could not load providers'],
  ])('renders the %s state from the URL', (state, text) => {
    renderAt(`/admin?state=${state}`)
    if (text) expect(screen.getByText(text)).toBeInTheDocument()
    else expect(screen.getByRole('status', { name: 'Loading providers' })).toBeInTheDocument()
    expect(screen.queryByText('Amazon Bedrock')).not.toBeInTheDocument()
  })
})
