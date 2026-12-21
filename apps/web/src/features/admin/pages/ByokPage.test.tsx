import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ByokPage } from './ByokPage'

const renderAt = (url = '/admin/byok') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <ByokPage />
    </MemoryRouter>,
  )

describe('ByokPage', () => {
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

  it('says it is a preview of a learner screen and shows the free quota', () => {
    renderAt()
    expect(screen.getByText('Preview of a learner screen')).toBeInTheDocument()
    expect(screen.getByText(/310,000 tokens \/ 500,000 tokens/)).toBeInTheDocument()
    expect(screen.queryByLabelText('API key')).not.toBeInTheDocument()
  })

  it('saves an own key, masks it, tests it and removes it', async () => {
    renderAt()
    fireEvent.click(screen.getByRole('radio', { name: /Use my own API key/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Save key' }))
    expect(screen.getByText('Paste the full API key from your provider')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('API key'), { target: { value: 'sk-test-1234567890' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save key' }))
    expect(screen.getByText('sk-••••••••7890')).toBeInTheDocument()
    expect(screen.getByText('Stored encrypted')).toBeInTheDocument()
    expect(screen.queryByText('sk-test-1234567890')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Test key' }))
    expect(screen.getByRole('button', { name: 'Testing…' })).toBeDisabled()
    expect(await screen.findByText('Key works', undefined, { timeout: 2000 })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Remove key' }))
    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Remove key' }))
    expect(screen.getByLabelText('API key')).toBeInTheDocument()
  })

  it('reports a key the provider rejects', async () => {
    renderAt()
    fireEvent.click(screen.getByRole('radio', { name: /Use my own API key/ }))
    fireEvent.change(screen.getByLabelText('API key'), { target: { value: 'bad-key-12345' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save key' }))
    fireEvent.click(screen.getByRole('button', { name: 'Test key' }))
    expect(await screen.findByText('Provider rejected the key', undefined, { timeout: 2000 })).toBeInTheDocument()
  })

  it.each([
    ['loading', 'Loading key settings'],
    ['error', 'Could not load your key settings'],
  ])('renders the %s state', (state, text) => {
    renderAt(`/admin/byok?state=${state}`)
    if (state === 'loading') expect(screen.getByRole('status', { name: text })).toBeInTheDocument()
    else expect(screen.getByText(text)).toBeInTheDocument()
  })
})
