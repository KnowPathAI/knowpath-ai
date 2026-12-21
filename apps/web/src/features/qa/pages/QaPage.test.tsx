import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QaPage } from './QaPage'

function mockViewport(wide: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: wide && query.includes('1280'),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  )
}

const renderAt = (url = '/qa') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/qa" element={<QaPage />} />
      </Routes>
    </MemoryRouter>,
  )

const ask = (text: string) => {
  fireEvent.change(screen.getByLabelText('Your question'), { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: 'Send' }))
}

describe('QaPage', () => {
  beforeEach(() => {
    mockViewport(true)
    // Radix radio items measure themselves; jsdom has no ResizeObserver.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
  })

  it('opens the cited chunk in a popover with only the cited passage', () => {
    renderAt()
    expect(screen.getAllByRole('button', { name: /^Source \d$/ })).toHaveLength(3)
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Source 2' }))
    expect(screen.getByTestId('cited-chunk')).toHaveTextContent('scaled by the keep probability')
    expect(screen.queryByText(/A typical keep probability/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'View source' })).not.toBeInTheDocument()
    expect(screen.queryByText(/Page 27/)).not.toBeInTheDocument()
  })

  it('shows the tool steps and the source cards of an answer', () => {
    renderAt()
    const steps = within(screen.getByRole('list', { name: 'Steps' }))
    expect(steps.getAllByText('Search knowledge base')).toHaveLength(2)
    expect(steps.getByText('“dropout overfitting”')).toBeInTheDocument()
    expect(
      within(screen.getByRole('list', { name: 'Sources used' })).getByText('lecture-03-generalization.pdf'),
    ).toBeInTheDocument()
  })

  it('scrolls to the newest message when a question is sent and when the answer arrives', async () => {
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    renderAt()
    scroll.mockClear()
    ask('So sánh L1 và L2')
    expect(scroll).toHaveBeenCalled()
    scroll.mockClear()
    await screen.findByText(/L1 đẩy nhiều trọng số/, undefined, { timeout: 3000 })
    expect(scroll).toHaveBeenCalled()
  })

  it('hides and shows the steps with the arrow', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Hide steps' }))
    expect(screen.queryByRole('list', { name: 'Steps' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Show steps/ }))
    expect(screen.getByRole('list', { name: 'Steps' })).toBeInTheDocument()
  })

  it('opens the citation popover when the mouse rests on it', async () => {
    renderAt()
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Source 2' }).parentElement as HTMLElement)
    expect(await screen.findByTestId('cited-chunk')).toBeInTheDocument()
  })

  it('opens the options menu with "/" and uses its items', () => {
    renderAt()
    fireEvent.change(screen.getByLabelText('Your question'), { target: { value: '/' } })
    const menu = screen.getByRole('dialog', { name: 'Options menu' })
    expect(screen.getByLabelText('Your question')).toHaveValue('')
    for (const item of ['AI Agents', 'Prompt Library', 'Output Settings', 'Upload Files', 'Send Audio', 'Open Editor'])
      expect(within(menu).getByRole('button', { name: item })).toBeInTheDocument()
    fireEvent.change(within(menu).getByRole('searchbox'), { target: { value: 'prompt' } })
    expect(within(menu).queryByRole('button', { name: 'AI Agents' })).not.toBeInTheDocument()
    fireEvent.click(within(menu).getByRole('button', { name: 'Prompt Library' }))
    fireEvent.click(within(menu).getByRole('button', { name: 'Compare two concepts' }))
    expect(screen.getByLabelText('Your question')).toHaveValue('Compare two concepts: ')
  })

  it('picks an agent from the options menu', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'More options' }))
    fireEvent.click(screen.getByRole('button', { name: 'AI Agents' }))
    fireEvent.click(screen.getByRole('button', { name: 'Study coach' }))
    expect(screen.getByRole('button', { name: 'Remove agent Study coach' })).toBeInTheDocument()
  })

  it('adds a thinking step when thinking mode is on', async () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'More options' }))
    fireEvent.click(screen.getByRole('switch', { name: 'Thinking Mode' }))
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
    ask('So sánh L1 và L2')
    expect(await screen.findByText(/L1 đẩy nhiều trọng số/, undefined, { timeout: 3000 })).toBeInTheDocument()
    expect(screen.getByText('Thinking')).toBeInTheDocument()
  })

  it('answers a new question after a short wait and reads every document', async () => {
    renderAt()
    expect(screen.getByText(/Searching all 14 documents/)).toBeInTheDocument()
    ask('So sánh L1 và L2')
    expect(screen.getByRole('status', { name: 'Writing the answer' })).toBeInTheDocument()
    expect(await screen.findByText(/L1 đẩy nhiều trọng số/, undefined, { timeout: 3000 })).toBeInTheDocument()
  })

  it('shows an error for a failing question and recovers on retry', async () => {
    renderAt()
    ask('cho tôi một lỗi')
    expect(await screen.findByText('The answer could not be written', undefined, { timeout: 3000 })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText(/L1 đẩy nhiều trọng số/, undefined, { timeout: 3000 })).toBeInTheDocument()
    expect(screen.queryByText('The answer could not be written')).not.toBeInTheDocument()
  })

  it('saves an answer to the wiki and reports a problem', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: /Save to wiki/ }))
    expect(screen.getByRole('textbox', { name: 'Page title' })).toHaveValue(
      'Dropout giúp giảm overfitting bằng cách nào?',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Save page' }))
    expect(screen.getByText(/^Saved “/)).toHaveTextContent(
      'Saved “Dropout giúp giảm overfitting bằng cách nào?” in Machine Learning.',
    )
    fireEvent.click(screen.getByRole('button', { name: /Report a problem/ }))
    fireEvent.click(screen.getByRole('radio', { name: 'A citation does not support the answer' }))
    fireEvent.click(screen.getByRole('button', { name: 'Send report' }))
    expect(screen.getByText('Thanks, the citation was reported.')).toBeInTheDocument()
  })

  it.each([
    ['empty', 'Ask your first question'],
    ['loading', null],
    ['error', 'Could not load this chat'],
  ])('renders the %s state from the URL', (state, text) => {
    renderAt(`/qa?state=${state}`)
    if (text) expect(screen.getByText(text)).toBeInTheDocument()
    else expect(screen.getByRole('status', { name: 'Loading chat' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Source 1' })).not.toBeInTheDocument()
  })

  it('starts a new chat with the empty state', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: /New chat/ }))
    expect(screen.getByText('Ask your first question')).toBeInTheDocument()
  })
})
