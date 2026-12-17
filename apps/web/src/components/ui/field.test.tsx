import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Field } from './field'
import { Input } from './input'
import { TagInput } from './tag-input'

describe('Field', () => {
  it('automatically connects the label and error to the control', () => {
    render(
      <Field label="Name" error="Name is required.">
        <Input />
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: 'Name' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(document.getElementById(input.getAttribute('aria-describedby')!)).toHaveTextContent('Name is required.')
  })
  it('adds field hints without losing a caller description', () => {
    render(
      <>
        <p id="extra">Additional help.</p>
        <Field label="Tags" hint="Choose a topic.">
          <TagInput value={[]} onChange={() => {}} />
        </Field>
        <Field label="Name" hint="Shown publicly.">
          <Input aria-describedby="extra" />
        </Field>
      </>,
    )
    expect(screen.getByRole('textbox', { name: 'Tags' })).toHaveAccessibleDescription('Choose a topic.')
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAccessibleDescription(
      'Additional help. Shown publicly.',
    )
  })
})
