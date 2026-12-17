import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CopyButton } from './copy-button'
import { SecretReveal } from './secret-reveal'

afterEach(() => vi.unstubAllGlobals())
describe('secret controls', () => {
  it('reports rejected clipboard access instead of claiming success', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: () => Promise.reject(new Error('blocked')) } })
    render(<CopyButton value="sample" />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(await screen.findByText(/Copy failed/)).toBeVisible()
  })
  it('does not render or copy a secret until revealed and cannot reopen a dismissed one-time view', () => {
    render(<SecretReveal value="sample-secret" revealOnce />)
    expect(screen.queryByText('sample-secret')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Copy secret' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Reveal secret' }))
    expect(screen.getByText('sample-secret')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Hide secret' }))
    expect(screen.queryByText('sample-secret')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reveal secret' })).not.toBeInTheDocument()
  })
})
