import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { LoginForm } from '@/components/shared/login-form'
import { AuthLayout } from '../auth-layout'

export function LoginPage() {
  const navigate = useNavigate()
  return (
    <AuthLayout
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
      <LoginForm
        onSuccess={() => {
          toast.success('Signed in')
          navigate('/qa')
        }}
      />
    </AuthLayout>
  )
}
