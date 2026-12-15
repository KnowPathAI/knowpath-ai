import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { useT } from '@/i18n'
import { nameFormSchema, type NameFormValues } from '@/lib/form-schemas'
import { FormField } from '@/components/shared/form-field'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
export function FormExample() {
  const t = useT()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NameFormValues>({ resolver: zodResolver(nameFormSchema(t('validation'))), defaultValues: { name: '' } })
  return (
    <form className="stack" noValidate onSubmit={handleSubmit(() => toast.info(t('sample')))}>
      <FormField id="showcase-name" label={t('name')} description={t('session')} error={errors.name?.message}>
        <Input
          id="showcase-name"
          {...register('name')}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'showcase-name-error' : 'showcase-name-help'}
        />
      </FormField>
      <Button className="self-start" type="submit">
        {t('check')}
      </Button>
    </form>
  )
}
