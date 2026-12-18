import type { ReactNode } from 'react'
import { Controller, type Control, type FieldValues, type FieldPath, type ControllerRenderProps } from 'react-hook-form'
import { Field } from '@/components/ui/field'

export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  render,
}: {
  control: Control<T>
  name: FieldPath<T>
  label: string
  hint?: string
  render: (field: ControllerRenderProps<T, FieldPath<T>>) => ReactNode
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field label={label} hint={hint} error={fieldState.error?.message}>
          {render(field)}
        </Field>
      )}
    />
  )
}
