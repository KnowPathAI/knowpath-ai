import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useT } from '@/i18n'
import { Button } from '@/components/ui/button'
import { Logo } from './logo'
export function ErrorPage({ code = 404 }: { code?: 403 | 404 | 410 | 500 }) {
  const t = useT()
  return (
    <main
      id="main-content"
      className="landing-wrap flex min-h-[80vh] flex-col items-center justify-center gap-6 text-center"
    >
      <Logo />
      <span className="text-8xl font-medium tracking-tighter text-primary">{code}</span>
      <h1>{t(code === 403 ? 'forbidden' : code === 410 ? 'revoked' : code === 500 ? 'serverError' : 'notFound')}</h1>
      <p className="muted">{t(code === 403 ? 'forbiddenBody' : code === 404 ? 'notFoundBody' : 'scaffoldNote')}</p>
      <div className="row">
        <Button asChild>
          <Link to="/">
            {t('home')}
            <ArrowRight />
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/login">{t('signIn')}</Link>
        </Button>
      </div>
    </main>
  )
}
