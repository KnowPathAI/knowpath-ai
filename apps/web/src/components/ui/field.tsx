import * as React from 'react'
import { Label } from './label'
import { FieldContext } from '@/lib/field-context'

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
}: {
  label: string
  hint?: string
  error?: string
  htmlFor?: string
  children: React.ReactNode
}) {
  const generated = React.useId()
  const id = htmlFor ?? generated
  const descriptionId = error || hint ? `${id}-description` : undefined
  return (
    <FieldContext.Provider value={{ id, descriptionId, invalid: !!error }}>
      <div className="grid min-w-0 gap-1.5">
        <Label htmlFor={id}>{label}</Label>
        {children}
        {error ? (
          <p id={descriptionId} role="alert" className="text-xs text-danger">
            {error}
          </p>
        ) : (
          hint && (
            <p id={descriptionId} className="text-xs text-muted-foreground">
              {hint}
            </p>
          )
        )}
      </div>
    </FieldContext.Provider>
  )
}
