import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Alert } from '@/components/ui/alert'
import { LogIn } from 'lucide-react'
import { AuthLayout } from '../auth-layout'
import { LoginFields } from '../LoginFields'

// Mock only: `?reason=expired|invalid|locked` shows the notice a real sign-in would return.
const NOTICES = {
  expired: { tone: 'info', title: 'Session expired', text: 'Sign in again to continue.' },
  invalid: { tone: 'danger', title: 'Incorrect email or password', text: 'Check your details and try again.' },
  locked: {
    tone: 'warning',
    title: 'Too many attempts',
    text: 'Sign-in is paused for 15 minutes. Try again later or reset your password.',
  },
} as const

export function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const reason = params.get('reason')
  const notice = reason && reason in NOTICES ? NOTICES[reason as keyof typeof NOTICES] : undefined
  return (
    <AuthLayout
      icon={LogIn}
      title="Welcome back"
      subtitle="Sign in to continue to your workspace."
      footer={
        <>
          No account?{' '}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Create one
          </Link>
        </>
      }
    >
      {notice && (
        <Alert tone={notice.tone} title={notice.title} className="mb-4">
          {notice.text}
        </Alert>
      )}
      <LoginFields
        onSuccess={() => {
          toast.success('Signed in')
          navigate('/qa')
        }}
      />
    </AuthLayout>
  )
}
