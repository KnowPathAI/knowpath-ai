import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from './confirm-dialog'

describe('ConfirmDialog', () => {
  it('keeps the dialog open and blocks duplicate submissions until the action completes', async () => {
    let finish!: () => void
    const action = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve
        }),
    )
    const close = vi.fn()
    render(
      <ConfirmDialog
        open
        onOpenChange={close}
        title="Delete source?"
        description="This removes the source."
        onConfirm={action}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(screen.getByRole('button', { name: 'Working…' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    expect(close).not.toHaveBeenCalled()
    finish()
    await waitFor(() => expect(close).toHaveBeenCalledWith(false))
    expect(action).toHaveBeenCalledTimes(1)
  })
  it('reports rejection without dismissing the dialog', async () => {
    const close = vi.fn()
    render(
      <ConfirmDialog
        open
        onOpenChange={close}
        title="Delete source?"
        description="This removes the source."
        onConfirm={() => Promise.reject(new Error('offline'))}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be completed')
    expect(close).not.toHaveBeenCalled()
  })
})
