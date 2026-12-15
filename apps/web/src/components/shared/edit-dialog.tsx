import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useT } from '@/i18n'
import { nameFormSchema, type NameFormValues } from '@/lib/form-schemas'
import { FormField } from './form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
interface EditDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  value: string
  onSave: (value: string) => void
  children?: ReactNode
}
export function EditDialog({ open, onOpenChange, title, value, onSave, children }: EditDialogProps) {
  const t = useT()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NameFormValues>({
    resolver: zodResolver(nameFormSchema(t('validation'))),
    defaultValues: { name: value },
  })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{t('session')}</DialogDescription>
        </DialogHeader>
        <form
          className="stack"
          noValidate
          onSubmit={handleSubmit(({ name }) => {
            onSave(name)
            onOpenChange(false)
          })}
        >
          <FormField id="edit-name" label={t('name')} error={errors.name?.message}>
            <Input
              id="edit-name"
              {...register('name')}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'edit-name-error' : undefined}
              autoFocus
            />
          </FormField>
          {children}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('cancel')}
            </Button>
            <Button type="submit">{t('save')}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
