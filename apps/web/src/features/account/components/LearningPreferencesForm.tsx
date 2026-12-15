import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { useT } from '@/i18n'
import { preferencesFormSchema, type PreferencesFormValues } from '@/lib/form-schemas'
import { FormField } from '@/components/shared/form-field'
import { ThemeSwitcher, LanguageSwitcher } from '@/components/shared/preferences'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
export function LearningPreferencesForm() {
  const t = useT()
  const [today] = useState(() => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date()))
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PreferencesFormValues>({
    resolver: zodResolver(preferencesFormSchema(t('validation'), today)),
    defaultValues: { goal: '', examDate: '', reviewTime: '' },
  })
  return (
    <form className="panel stack max-w-2xl" noValidate onSubmit={handleSubmit(() => toast.info(t('unavailable')))}>
      <div className="row">
        <ThemeSwitcher />
        <LanguageSwitcher />
      </div>
      <FormField id="preference-goal" label={t('goal')} error={errors.goal?.message}>
        <Input
          id="preference-goal"
          {...register('goal')}
          aria-invalid={!!errors.goal}
          aria-describedby={errors.goal ? 'preference-goal-error' : undefined}
        />
      </FormField>
      <FormField id="preference-date" label={t('exam')} error={errors.examDate?.message}>
        <Input
          id="preference-date"
          type="date"
          min={today}
          {...register('examDate')}
          aria-invalid={!!errors.examDate}
          aria-describedby={errors.examDate ? 'preference-date-error' : undefined}
        />
      </FormField>
      <FormField id="preference-time" label={t('reviewTime')} error={errors.reviewTime?.message}>
        <Input
          id="preference-time"
          type="time"
          {...register('reviewTime')}
          aria-invalid={!!errors.reviewTime}
          aria-describedby={errors.reviewTime ? 'preference-time-error' : undefined}
        />
      </FormField>
      <label className="row">
        <Switch />
        {t('channels')}
      </label>
      <Button className="self-start" type="submit">
        {t('check')}
      </Button>
    </form>
  )
}
