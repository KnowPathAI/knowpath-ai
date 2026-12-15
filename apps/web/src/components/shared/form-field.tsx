import type { ReactNode } from 'react'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
interface FormFieldProps {
  id: string
  label: string
  description?: string
  error?: string
  children: ReactNode
}
export function FormField({ id, label, description, error, children }: FormFieldProps) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children}
      {description && <FieldDescription id={`${id}-help`}>{description}</FieldDescription>}
      {error && (
        <FieldError id={`${id}-error`} role="alert">
          {error}
        </FieldError>
      )}
    </Field>
  )
}
