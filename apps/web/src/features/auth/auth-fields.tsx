import { useState } from 'react'
import { Eye, EyeOff, type LucideIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'

type InputProps = React.ComponentProps<'input'>

/** Input with a leading icon. Must sit inside a `Field` so the id/aria wiring still applies. */
export function IconInput({ icon, className, ...props }: InputProps & { icon: LucideIcon }) {
  return (
    <div className="relative">
      <Icon
        icon={icon}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
      />
      <Input className={`pl-9 ${className ?? ''}`} {...props} />
    </div>
  )
}

/** Password input with a lock icon and a show/hide button. */
export function PasswordInput({ icon, className, ...props }: InputProps & { icon: LucideIcon }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <Icon
        icon={icon}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
      />
      <Input type={visible ? 'text' : 'password'} className={`pr-10 pl-9 ${className ?? ''}`} {...props} />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
      >
        <Icon icon={visible ? EyeOff : Eye} />
      </button>
    </div>
  )
}

const PROVIDERS = ['Google', 'GitHub', 'Microsoft'] as const

/** One row of icon-only social buttons (mock: each just shows a toast, or calls `onGoogle`). */
export function SocialRow({ onGoogle }: { onGoogle?: () => void }) {
  return (
    <>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or continue with <span className="h-px flex-1 bg-border" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {PROVIDERS.map((name) => (
          <Button
            key={name}
            type="button"
            variant="outline"
            size="lg"
            aria-label={`Continue with ${name}`}
            onClick={() => (name === 'Google' && onGoogle ? onGoogle() : toast.info(`${name} sign-in is mocked`))}
          >
            <ProviderMark name={name} />
          </Button>
        ))}
      </div>
    </>
  )
}

// Simplified brand marks drawn inline, one per sign-in method.
function ProviderMark({ name }: { name: (typeof PROVIDERS)[number] }) {
  if (name === 'Google')
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
        <path
          fill="#4285F4"
          d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.57-5.17 3.57-8.81Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3a7.2 7.2 0 0 1-10.7-3.78H1.35v3.1A12 12 0 0 0 12 24Z"
        />
        <path fill="#FBBC05" d="M5.36 14.31a7.2 7.2 0 0 1 0-4.62v-3.1H1.35a12 12 0 0 0 0 10.82l4.01-3.1Z" />
        <path
          fill="#EA4335"
          d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.35 6.59l4.01 3.1C6.3 6.87 8.9 4.75 12 4.75Z"
        />
      </svg>
    )
  if (name === 'GitHub')
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-foreground">
        <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
      </svg>
    )
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
      <path fill="#F25022" d="M1 1h10.5v10.5H1z" />
      <path fill="#7FBA00" d="M12.5 1H23v10.5H12.5z" />
      <path fill="#00A4EF" d="M1 12.5h10.5V23H1z" />
      <path fill="#FFB900" d="M12.5 12.5H23V23H12.5z" />
    </svg>
  )
}
