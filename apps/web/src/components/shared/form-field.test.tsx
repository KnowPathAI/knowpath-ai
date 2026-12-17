import { fireEvent, render, screen } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { describe, expect, it } from 'vitest'
import { Input } from '@/components/ui/input'
import { FormField } from './form-field'

const schema = z.object({ name: z.string().min(1, 'Enter a name.') })
function Example() {
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: '' } })
  return (
    <form onSubmit={form.handleSubmit(() => {})}>
      <FormField control={form.control} name="name" label="Name" render={(field) => <Input {...field} />} />
      <button type="submit">Save</button>
    </form>
  )
}
describe('FormField', () => {
  it('connects schema validation feedback to the field control', async () => {
    render(<Example />)
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a name.')
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true')
  })
})
