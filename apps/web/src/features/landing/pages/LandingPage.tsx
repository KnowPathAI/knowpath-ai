import { ArrowRight, BookOpen, GraduationCap, Network, Quote, ShieldCheck, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { Tile } from '@/components/ui/tile'
import { Logo } from '@/components/shared/logo'

const FEATURES = [
  {
    icon: Upload,
    kind: 'source',
    title: 'Import anything',
    text: 'PDFs, slides, videos and web pages go through one pipeline.',
  },
  {
    icon: BookOpen,
    kind: 'concept',
    title: 'Living wiki',
    text: 'Pages and [[links]] are generated and kept in sync for you.',
  },
  {
    icon: Quote,
    kind: 'query',
    title: 'Cited answers',
    text: 'Each claim points to the page and passage it came from.',
  },
  {
    icon: Network,
    kind: 'entity',
    title: 'Knowledge graph',
    text: 'Explore how concepts connect, filter by type and community.',
  },
  {
    icon: GraduationCap,
    kind: 'overview',
    title: 'Study mode',
    text: 'Flashcards and quizzes built from your own material.',
  },
  { icon: ShieldCheck, kind: 'other', title: 'Private by default', text: 'Your sources stay in your workspace.' },
] as const

export function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-soft/50 via-background to-background to-60%">
      <header className="mx-auto flex max-w-[1100px] items-center justify-between px-6 py-5">
        <Logo />
        <nav className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link to="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link to="/register">Get started</Link>
          </Button>
        </nav>
      </header>

      <section className="mx-auto max-w-[900px] px-6 pt-20 pb-24 text-center">
        <h1 className="text-5xl leading-[1.1] font-bold tracking-tight sm:text-6xl">
          The private <span className="text-primary">knowledge base</span> for your courses
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
          Upload your material, get a wiki, a graph and an assistant that cites its sources.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button size="lg" asChild>
            <Link to="/register">
              Get started free <Icon icon={ArrowRight} />
            </Link>
          </Button>
          <Button size="lg" variant="ink" asChild>
            <Link to="/qa">See the demo</Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1100px] gap-4 px-6 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <Card key={f.title} className="flex flex-col gap-3 p-5 hover:-translate-y-0.5">
            <Tile icon={f.icon} kind={f.kind} size="lg" />
            <h3 className="font-semibold">{f.title}</h3>
            <p className="text-sm text-muted-foreground">{f.text}</p>
          </Card>
        ))}
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        KnowPath AI · Capstone project
      </footer>
    </div>
  )
}
