import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { UsageMeter } from './usage-meter'

describe('UsageMeter', () => {
  it('bounds the bar while preserving an exceeded quota in the text', () => {
    render(<UsageMeter label="Tokens" used={150} limit={100} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getByText('Limit reached')).toBeVisible()
    expect(screen.getByText('150 / 100')).toBeVisible()
  })
  it('distinguishes unlimited usage from a zero quota', () => {
    const { rerender } = render(<UsageMeter label="Tokens" used={10} />)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.getByText(/Unlimited/)).toBeVisible()
    rerender(<UsageMeter label="Tokens" used={1} limit={0} />)
    expect(screen.getByText('Limit reached')).toBeVisible()
  })
})
