import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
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
      <QaPage />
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

  it('opens the cited chunk next to the chat and highlights it', () => {
    renderAt()
    expect(screen.getAllByRole('button', { name: /^Source \d$/ })).toHaveLength(3)
    fireEvent.click(screen.getByRole('button', { name: 'Source 2' }))
    const panel = screen.getByRole('complementary', { name: 'Source document' })
    const cited = panel.querySelector('[aria-current="true"]')
    expect(cited).toHaveTextContent('scaled by the keep probability')
    expect(within(panel).getByText('Cited passage')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Source 3' }))
    expect(
      screen.getByRole('complementary', { name: 'Source document' }).querySelector('[aria-current="true"]'),
    ).toHaveTextContent('ensemble of exponentially many')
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
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent(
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
