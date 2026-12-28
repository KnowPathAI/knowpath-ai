import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ContentState } from './content-state'

it('hides content while loading and lets the user retry a failure', () => {
  const retry = vi.fn()
  const props = {
    emptyTitle: 'No pages',
    emptyDescription: 'Add a page.',
    onRetry: retry,
    children: <p>Page content</p>,
  }
  const { rerender } = render(<ContentState {...props} state="loading" />)
  expect(screen.getByRole('status')).toBeInTheDocument()
  expect(screen.queryByText('Page content')).not.toBeInTheDocument()
  rerender(<ContentState {...props} state="error" />)
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(retry).toHaveBeenCalledOnce()
  rerender(<ContentState {...props} state="empty" />)
  expect(screen.getByText('No pages')).toBeInTheDocument()
  rerender(<ContentState {...props} state={null} />)
  expect(screen.getByText('Page content')).toBeInTheDocument()
})
