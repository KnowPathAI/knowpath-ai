import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { InlineAlert } from '@/components/shared/inline-alert'
import { FormField } from '@/components/shared/form-field'
import { RoleSwitcher } from '@/components/shared/role-switcher'
import { DemoButton } from '@/components/shared/demo-button'
import { authFormSchema, type AuthFormValues } from '@/lib/form-schemas'
import { useT, type TextKey } from '@/i18n'
export function Component() {
  const t = useT(),
    path = useLocation().pathname
  const title: TextKey =
    path === '/register'
      ? 'register'
      : path === '/forgot-password'
        ? 'forgot'
        : path === '/reset-password'
          ? 'resetPassword'
          : 'signIn'
  const needsPassword = title !== 'forgot'
  const [valid, setValid] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authFormSchema(t('authValidation'), needsPassword)),
    defaultValues: { email: '', password: '' },
  })
  return (
    <main id="main-content" className="landing-wrap py-16">
      <div className="panel mx-auto max-w-lg stack !p-8">
        <p className="eyebrow">KnowPath AI</p>
        <h1>{t(title)}</h1>
        <p className="muted">{t('authNote')}</p>
        <form className="stack" noValidate onSubmit={handleSubmit(() => setValid(true))}>
          <FormField id="auth-email" label={t('email')} error={errors.email?.message}>
            <Input
              id="auth-email"
              type="email"
              {...register('email')}
              autoComplete="email"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'auth-email-error' : undefined}
            />
          </FormField>
          {needsPassword && (
            <FormField id="auth-password" label={t('password')} error={errors.password?.message}>
              <Input
                id="auth-password"
                type="password"
                {...register('password')}
                autoComplete={title === 'signIn' ? 'current-password' : 'new-password'}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'auth-password-error' : undefined}
              />
            </FormField>
          )}
          {(title === 'resetPassword' || title === 'register') && (
            <FormField id="auth-otp" label={t('otp')}>
              <Input id="auth-otp" inputMode="numeric" maxLength={6} disabled placeholder="••••••" />
            </FormField>
          )}
          <Button type="submit" variant="outline">
            {t('check')}
          </Button>
          {valid && <InlineAlert>{t('authNoDelivery')}</InlineAlert>}
        </form>
        <DemoButton />
        <div className="row justify-between">
          <Link className="text-primary" to="/register">
            {t('register')}
          </Link>
          <Link className="text-primary" to="/forgot-password">
            {t('forgot')}
          </Link>
        </div>
        <hr />
        <RoleSwitcher />
        <Link className="text-primary" to="/admin">
          {t('admin')} →
        </Link>
      </div>
    </main>
  )
}
