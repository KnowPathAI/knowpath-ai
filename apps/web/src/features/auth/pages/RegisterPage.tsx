import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Lock, Mail, MailCheck, User, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { FormField } from '@/components/shared/form-field'
import { AuthLayout } from '../auth-layout'
import { OtpVerifyStep } from '../OtpVerifyStep'
import { IconInput, PasswordInput, SocialRow } from '../auth-fields'

const schema = z.object({
  name: z.string().trim().min(1, 'Enter your name.'),
  email: z.email('Enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Use at least 8 characters.')
    .refine((value) => /[A-Z]|\d/.test(value), 'Add a capital letter or a number.'),
})
type Values = z.infer<typeof schema>

const strength = (pw: string) =>
  [pw.length >= 8, /[A-Z]/.test(pw), /\d/.test(pw), /[^A-Za-z0-9]/.test(pw)].filter(Boolean).length * 25

const footer = (
  <>
    Already registered?{' '}
    <Link to="/login" className="font-medium text-primary hover:underline">
      Sign in
    </Link>
  </>
)

export function RegisterPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'details' | 'verify'>('details')
  const [agree, setAgree] = useState(false)
  const [agreeError, setAgreeError] = useState<string>()
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '' },
  })
  const { isSubmitting } = form.formState
  const email = useWatch({ control: form.control, name: 'email' })

  // Mock rule: "taken@example.com" is already registered.
  const submit = async (values: Values) => {
    if (!agree) {
      setAgreeError('You need to accept the terms.')
      return
    }
    await new Promise((resolve) => setTimeout(resolve, 800))
    if (values.email.toLowerCase() === 'taken@example.com') {
      form.setError('email', { message: 'This email is already registered. Try signing in.' })
      return
    }
    toast.success('Verification code sent')
    setStep('verify')
  }

  const google = () => {
    toast.success('Signed up with Google')
    navigate('/workspace/new')
  }

  if (step === 'verify') {
    return (
      <AuthLayout title="Enter the code we emailed you" icon={MailCheck} footer={footer}>
        <OtpVerifyStep email={email} onBack={() => setStep('details')} onVerified={() => navigate('/workspace/new')} />
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      icon={UserPlus}
      title="Create your account"
      subtitle="Start building a knowledge base from your documents."
      footer={footer}
    >
      <form onSubmit={form.handleSubmit(submit)} className="grid gap-4" noValidate>
        <FormField
          control={form.control}
          name="name"
          label="Full name"
          render={(field) => <IconInput icon={User} autoComplete="name" {...field} />}
        />
        <FormField
          control={form.control}
          name="email"
          label="Email"
          render={(field) => <IconInput icon={Mail} type="email" autoComplete="email" {...field} />}
        />
        <FormField
          control={form.control}
          name="password"
          label="Password"
          hint="8+ characters with a capital letter or a number."
          render={(field) => (
            <>
              <PasswordInput icon={Lock} autoComplete="new-password" {...field} />
              <Progress value={strength(field.value)} className="mt-1 h-1.5" aria-label="Password strength" />
            </>
          )}
        />
        <div>
          <div className="flex items-center gap-2 text-sm">
            <Checkbox
              id="agree"
              checked={agree}
              onCheckedChange={(value) => {
                setAgree(value === true)
                setAgreeError(undefined)
              }}
            />
            <Label htmlFor="agree" className="font-normal">
              I agree to the terms and privacy policy
            </Label>
          </div>
          {agreeError && (
            <p role="alert" className="mt-1.5 text-xs text-danger">
              {agreeError}
            </p>
          )}
        </div>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? 'Sending code…' : 'Create account'}
        </Button>
        <SocialRow onGoogle={google} />
      </form>
    </AuthLayout>
  )
}
