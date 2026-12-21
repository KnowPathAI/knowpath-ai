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

const openTab = (name: string) => fireEvent.mouseDown(screen.getByRole('tab', { name }), { button: 0 })
const fallbackNames = () =>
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

  describe('Models tab', () => {
    it('shows providers with logos and how many models are enabled', () => {
      renderAt()
      const providers = within(screen.getByRole('navigation', { name: 'Providers' }))
      expect(providers.getByText('4 / 15 enabled')).toBeInTheDocument()
      expect(providers.getByRole('img', { name: 'OpenAI logo' })).toBeInTheDocument()
      expect(providers.getByText('1 / 4 enabled')).toBeInTheDocument()
    })

    it('filters models by provider and by search', () => {
      renderAt()
      expect(screen.getByText('Showing 15 of 15 models')).toBeInTheDocument()
      fireEvent.click(
        within(screen.getByRole('navigation', { name: 'Providers' })).getByRole('button', { name: /^Anthropic/ }),
      )
      expect(screen.getByText('Showing 3 of 15 models')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'GPT-6.1 Sol' })).not.toBeInTheDocument()
      fireEvent.change(screen.getByRole('searchbox', { name: 'Search models' }), { target: { value: 'opus' } })
      expect(screen.getByText('Showing 1 of 15 models')).toBeInTheDocument()
      fireEvent.change(screen.getByRole('searchbox', { name: 'Search models' }), { target: { value: 'zzz' } })
      expect(screen.getByText('No model matches your search.')).toBeInTheDocument()
    })

    it('enables a model and updates the counts', () => {
      renderAt()
      fireEvent.click(screen.getByRole('switch', { name: 'Enable GPT-6.3 Astra' }))
      const providers = within(screen.getByRole('navigation', { name: 'Providers' }))
      expect(providers.getByText('5 / 15 enabled')).toBeInTheDocument()
      expect(providers.getByText('2 / 4 enabled')).toBeInTheDocument()
    })

    it('shows the details of the selected model and changes the default', () => {
      renderAt()
      const detail = within(screen.getByRole('region', { name: 'Model details' }))
      expect(detail.getByRole('heading', { name: 'GPT-6.1 Sol' })).toBeInTheDocument()
      expect(detail.getByText('Default')).toBeInTheDocument()
      expect(detail.getByText('1M')).toBeInTheDocument()
      expect(detail.getByText('Web Browser')).toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: 'Claude Sonnet 5.5' }))
      const next = within(screen.getByRole('region', { name: 'Model details' }))
      expect(next.getByRole('heading', { name: 'Claude Sonnet 5.5' })).toBeInTheDocument()
      expect(next.queryByText('Default')).not.toBeInTheDocument()
      fireEvent.click(next.getByRole('button', { name: 'Set as default' }))
      expect(within(screen.getByRole('region', { name: 'Model details' })).getByText('Default')).toBeInTheDocument()
    })

    it('shows capabilities, supported or not, on the Overview tab', () => {
      renderAt()
      fireEvent.click(screen.getByRole('button', { name: 'Qwen3 8B' }))
      const caps = within(screen.getByRole('region', { name: 'Capabilities' }))
      expect(caps.getByText('Thinking mode').parentElement).toHaveTextContent('supported')
      expect(caps.getByText('Vision').parentElement).toHaveTextContent('not supported')
    })

    it('saves parameters on the Parameters tab', () => {
      renderAt()
      fireEvent.mouseDown(screen.getByRole('tab', { name: 'Parameters' }), { button: 0 })
      fireEvent.change(screen.getByRole('textbox', { name: 'Temperature' }), { target: { value: '0.7' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save parameters' }))
      expect(screen.getByText('Saved')).toBeInTheDocument()
      fireEvent.change(screen.getByRole('textbox', { name: 'Top P' }), { target: { value: '0.9' } })
      expect(screen.queryByText('Saved')).not.toBeInTheDocument()
    })

    it('keeps saved parameters per model after switching tabs or models', () => {
      renderAt()
      fireEvent.mouseDown(screen.getByRole('tab', { name: 'Parameters' }), { button: 0 })
      fireEvent.change(screen.getByRole('textbox', { name: 'Temperature' }), { target: { value: '0.75' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save parameters' }))
      fireEvent.mouseDown(screen.getByRole('tab', { name: 'Overview' }), { button: 0 })
      fireEvent.mouseDown(screen.getByRole('tab', { name: 'Parameters' }), { button: 0 })
      expect(screen.getByRole('textbox', { name: 'Temperature' })).toHaveValue('0.75')
      fireEvent.click(screen.getByRole('button', { name: 'Claude Sonnet 5.5' }))
      fireEvent.mouseDown(screen.getByRole('tab', { name: 'Parameters' }), { button: 0 })
      expect(screen.getByRole('textbox', { name: 'Temperature' })).toHaveValue('0.2')
      fireEvent.click(screen.getByRole('button', { name: 'GPT-6.1 Sol' }))
      fireEvent.mouseDown(screen.getByRole('tab', { name: 'Parameters' }), { button: 0 })
      expect(screen.getByRole('textbox', { name: 'Temperature' })).toHaveValue('0.75')
      openTab('API keys')
      openTab('Models')
      fireEvent.mouseDown(screen.getByRole('tab', { name: 'Parameters' }), { button: 0 })
      expect(screen.getByRole('textbox', { name: 'Temperature' })).toHaveValue('0.75')
    })

    it('opens provider settings from the gear', () => {
      renderAt()
      fireEvent.click(screen.getByRole('button', { name: 'Settings for OpenAI' }))
      expect(screen.getByRole('dialog', { name: 'Edit OpenAI' })).toBeInTheDocument()
    })

    it('adds a custom model with the manual form', async () => {
      renderAt()
      fireEvent.click(screen.getByRole('button', { name: /Add custom model/ }))
      const dialog = screen.getByRole('dialog', { name: 'Add Custom Model' })
      fireEvent.click(within(dialog).getByRole('button', { name: 'Test & Save' }))
      expect(within(dialog).getByText('Name is required')).toBeInTheDocument()
      expect(within(dialog).getByText('Model ID is required')).toBeInTheDocument()
      expect(within(dialog).getByText('Endpoint URL is required')).toBeInTheDocument()
      fireEvent.change(within(dialog).getByRole('textbox', { name: 'Name' }), { target: { value: 'Campus model' } })
      fireEvent.change(within(dialog).getByRole('textbox', { name: 'Model ID' }), { target: { value: 'campus-1' } })
      fireEvent.change(within(dialog).getByRole('textbox', { name: 'Endpoint URL' }), {
        target: { value: 'http://localhost:8080/v1/completions' },
      })
      fireEvent.click(within(dialog).getByRole('button', { name: 'Test & Save' }))
      expect(within(dialog).getByRole('button', { name: 'Testing…' })).toBeDisabled()
      expect(await screen.findByText('Showing 16 of 16 models', undefined, { timeout: 2000 })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Campus model' })).toBeInTheDocument()
    })

    it('fills the form from pasted JSON', () => {
      renderAt()
      fireEvent.click(screen.getByRole('button', { name: /Add custom model/ }))
      const dialog = screen.getByRole('dialog', { name: 'Add Custom Model' })
      fireEvent.mouseDown(within(dialog).getByRole('tab', { name: 'Import JSON' }), { button: 0 })
      fireEvent.change(within(dialog).getByRole('textbox', { name: 'Model JSON' }), { target: { value: 'nope' } })
      fireEvent.click(within(dialog).getByRole('button', { name: 'Import' }))
      expect(within(dialog).getByText(/at least "name" and "id"/)).toBeInTheDocument()
      fireEvent.change(within(dialog).getByRole('textbox', { name: 'Model JSON' }), {
        target: { value: '{"name":"Kimi","id":"kimi-2.5","context":256000}' },
      })
      fireEvent.click(within(dialog).getByRole('button', { name: 'Import' }))
      expect(within(dialog).getByRole('textbox', { name: 'Name' })).toHaveValue('Kimi')
      expect(within(dialog).getByRole('textbox', { name: 'Context Length' })).toHaveValue('256000')
    })

    it('asks for the key when the authentication type needs one', () => {
      renderAt()
      fireEvent.click(screen.getByRole('button', { name: /Add custom model/ }))
      const dialog = screen.getByRole('dialog', { name: 'Add Custom Model' })
      expect(within(dialog).queryByLabelText('API key')).not.toBeInTheDocument()
      fireEvent.click(within(dialog).getByRole('combobox', { name: 'Authentication Type' }))
      fireEvent.click(screen.getByRole('option', { name: 'API key' }))
      expect(within(dialog).getByLabelText('API key')).toBeInTheDocument()
    })
  })

  describe('API keys tab', () => {
    it('changes the fallback order and the primary provider', () => {
      renderAt()
      openTab('API keys')
      expect(fallbackNames().slice(0, 2)).toEqual(['Anthropic', 'OpenAI'])
      fireEvent.click(screen.getByRole('button', { name: 'Move OpenAI up' }))
      expect(fallbackNames().slice(0, 2)).toEqual(['OpenAI', 'Anthropic'])
      expect(within(screen.getAllByRole('listitem')[0]).getByText('Primary')).toBeInTheDocument()
      fireEvent.click(screen.getByRole('switch', { name: 'Enable OpenAI' }))
      expect(within(screen.getAllByRole('listitem')[1]).getByText('Primary')).toBeInTheDocument()
    })

    it('tests a connection and reports the result', async () => {
      renderAt()
      openTab('API keys')
      const items = screen.getAllByRole('listitem')
      const anthropic = items[0]
      fireEvent.click(within(anthropic).getByRole('button', { name: 'Test connection' }))
      expect(within(anthropic).getByRole('button', { name: 'Testing…' })).toBeDisabled()
      expect(await within(anthropic).findByText('Connected', undefined, { timeout: 2000 })).toBeInTheDocument()
      const ollama = items[5]
      fireEvent.click(within(ollama).getByRole('button', { name: 'Test connection' }))
      expect(await within(ollama).findByText('Connection failed', undefined, { timeout: 2000 })).toBeInTheDocument()
    })

    it('edits a provider and validates required fields', () => {
      renderAt()
      openTab('API keys')
      fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0])
      const dialog = screen.getByRole('dialog')
      fireEvent.change(within(dialog).getByRole('textbox', { name: 'Default model' }), { target: { value: '' } })
      fireEvent.click(within(dialog).getByRole('button', { name: 'Save provider' }))
      expect(within(dialog).getByText('Name and default model are required')).toBeInTheDocument()
      fireEvent.change(within(dialog).getByRole('textbox', { name: 'Default model' }), {
        target: { value: 'claude-opus-5-5' },
      })
      fireEvent.click(within(dialog).getByRole('button', { name: 'Save provider' }))
      expect(screen.getByText('claude-opus-5-5')).toBeInTheDocument()
    })
  })

  it('edits a token limit on the quota tab and allows unlimited', () => {
    renderAt()
    openTab('Quota')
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
    ['Personal: minh', '123456'],
    ['Lê Thu Hà', '250000'],
  ])('keeps the saved limit of %s after switching tabs', (name, limit) => {
    renderAt()
    openTab('Quota')
    fireEvent.click(screen.getByRole('button', { name: `Edit limit for ${name}` }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Token limit' }), { target: { value: limit } })
    fireEvent.click(screen.getByRole('button', { name: 'Save limit' }))
    openTab('API keys')
    openTab('Quota')
    fireEvent.click(screen.getByRole('button', { name: `Edit limit for ${name}` }))
    expect(screen.getByRole('textbox', { name: 'Token limit' })).toHaveValue(limit)
  })

  it.each([
    ['empty', 'No models yet', 'Loading models'],
    ['loading', null, 'Loading models'],
    ['error', 'Could not load models', null],
  ])('renders the %s state of the models tab from the URL', (state, text, loading) => {
    renderAt(`/admin?state=${state}`)
    if (text) expect(screen.getByText(text)).toBeInTheDocument()
    if (state === 'loading') expect(screen.getByRole('status', { name: loading as string })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Model details' })).not.toBeInTheDocument()
  })

  it('renders the loading state of the API keys tab', () => {
    renderAt('/admin?state=loading')
    openTab('API keys')
    expect(screen.getByRole('status', { name: 'Loading providers' })).toBeInTheDocument()
  })
})
