import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { UnsavedChangesDialog } from './unsaved-changes-dialog'

describe('UnsavedChangesDialog', () => {
  it('keeps edits after a failed save without discarding them', async () => {
    const close = vi.fn(),
      discard = vi.fn()
    render(
      <UnsavedChangesDialog
        open
        onOpenChange={close}
        onDiscard={discard}
        onSave={() => Promise.reject(new Error('offline'))}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be saved')
    expect(close).not.toHaveBeenCalled()
    expect(discard).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Keep editing' }))
    expect(close).toHaveBeenCalledWith(false)
  })
})
