import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { OtpInput } from '@/components/shared/otp-input'
import { formatClock } from '@/lib/format-clock'

const CODE_LENGTH = 6
const EXPIRES_IN = 300
const RESEND_AFTER = 30
const MAX_ATTEMPTS = 3

// Mock rules: "000000" is always wrong; `?otp=expired` starts with an expired code.
export function OtpVerifyStep({
  email,
  onVerified,
  onBack,
}: {
  email: string
  onVerified: () => void
  onBack: () => void
}) {
  const [params] = useSearchParams()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string>()
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS)
  const [expiresIn, setExpiresIn] = useState(params.get('otp') === 'expired' ? 0 : EXPIRES_IN)
  const [resendIn, setResendIn] = useState(RESEND_AFTER)
  const [verifying, setVerifying] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const alive = useRef(true)

  // Nothing from the pending verify() may run once the step is gone.
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setExpiresIn((value) => Math.max(0, value - 1))
      setResendIn((value) => Math.max(0, value - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const expired = expiresIn === 0
  const locked = attemptsLeft === 0

  // The boxes are disabled while verifying, which drops focus; hand it back to the first box.
  useEffect(() => {
    if (!verifying && !locked) formRef.current?.querySelector('input')?.focus()
  }, [verifying, locked])

  const verify = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(undefined)
    if (expired) return setError('This code has expired. Request a new one.')
    setVerifying(true)
    await new Promise((resolve) => setTimeout(resolve, 700))
    if (!alive.current) return
    setVerifying(false)
    if (code === '000000') {
      const left = attemptsLeft - 1
      setAttemptsLeft(left)
      setCode('')
      return setError(
        left > 0
          ? `That code is incorrect. ${left} ${left === 1 ? 'attempt' : 'attempts'} left.`
          : 'Too many incorrect codes. Request a new one.',
      )
    }
    toast.success('Email verified')
    onVerified()
  }

  const resend = () => {
    setCode('')
    setError(undefined)
    setAttemptsLeft(MAX_ATTEMPTS)
    setExpiresIn(EXPIRES_IN)
    setResendIn(RESEND_AFTER)
    toast.success('A new code was sent')
  }

  return (
    <form ref={formRef} onSubmit={verify} className="grid gap-5" noValidate>
      <p className="text-sm text-muted-foreground">
        Code sent to <span className="font-medium break-words text-foreground">{email}</span>
      </p>

      <div className="grid gap-2">
        <OtpInput
          value={code}
          onChange={setCode}
          length={CODE_LENGTH}
          invalid={!!error}
          autoFocus
          disabled={verifying || locked}
        />
        {!expired && (
          <p className="text-xs text-muted-foreground" role="timer">
            The code expires in {formatClock(expiresIn)}.
          </p>
        )}
      </div>

      {error && <Alert tone="danger">{error}</Alert>}
      {expired && !error && (
        <Alert tone="warning" title="Code expired">
          Codes are valid for 5 minutes. Request a new one to continue.
        </Alert>
      )}

      <Button type="submit" size="lg" disabled={code.length < CODE_LENGTH || verifying || expired || locked}>
        {verifying ? 'Verifying…' : 'Verify and continue'}
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Button type="button" variant="ghost" size="sm" disabled={verifying} onClick={onBack}>
          <Icon icon={ArrowLeft} /> Use a different email
        </Button>
        <Button
          type="button"
          variant="link"
          size="sm"
          disabled={verifying || (resendIn > 0 && !expired && !locked)}
          onClick={resend}
        >
          {resendIn > 0 && !expired && !locked ? `Resend code in ${resendIn}s` : 'Resend code'}
        </Button>
      </div>
    </form>
  )
}
