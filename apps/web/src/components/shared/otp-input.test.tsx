import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { OtpInput } from './otp-input'

function Harness({ initial = '' }: { initial?: string }) {
  const [value, setValue] = useState(initial)
  return (
    <>
      <OtpInput value={value} onChange={setValue} />
      <output aria-label="current">{value}</output>
    </>
  )
}

const box = (n: number) => screen.getByLabelText(`Digit ${n} of 6`)

describe('OtpInput', () => {
  it('moves forward after a digit and ignores non-digits', () => {
    render(<Harness />)
    fireEvent.change(box(1), { target: { value: 'a' } })
    expect(screen.getByLabelText('current')).toHaveTextContent('')
    fireEvent.change(box(1), { target: { value: '7' } })
    expect(screen.getByLabelText('current')).toHaveTextContent('7')
    expect(box(2)).toHaveFocus()
  })

  it('fills every box from a pasted code', () => {
    render(<Harness />)
    fireEvent.paste(box(1), { clipboardData: { getData: () => '48 29-17 99' } })
    expect(screen.getByLabelText('current')).toHaveTextContent('482917')
    expect(box(6)).toHaveFocus()
  })

  it('removes the previous digit on backspace in an empty box', () => {
    render(<Harness initial="12" />)
    box(3).focus()
    fireEvent.keyDown(box(3), { key: 'Backspace' })
    expect(screen.getByLabelText('current')).toHaveTextContent('1')
    expect(box(2)).toHaveFocus()
  })

  it('does not let focus skip an empty box', () => {
    render(<Harness initial="1" />)
    box(5).focus()
    expect(box(2)).toHaveFocus()
  })

  it('clears a digit when the box is emptied without a key event (cut, Delete, IME)', () => {
    render(<Harness initial="123" />)
    fireEvent.change(box(2), { target: { value: '' } })
    expect(screen.getByLabelText('current')).toHaveTextContent('13')
  })

  it('focuses the first box on mount when autoFocus is set', () => {
    render(<OtpInput value="" onChange={() => {}} autoFocus />)
    expect(box(1)).toHaveFocus()
  })
})
