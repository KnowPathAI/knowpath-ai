import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { KpiCard } from '@/components/shared/kpi-card'
import { studyPaths, studySources, studyFlashcards, type StudyTopic } from '@/mocks/study'
import { EmptyState } from '@/components/shared/empty-state'
import { StudyPage } from '../StudyPage'
import { useStudy } from '../StudySession'
export function ProgressPage() {
  const session = useStudy()
  const path = studyPaths.find((p) => p.id === session.path)!
  const done = path.topics.filter((t) => (session.scores[path.id + ':' + t] ?? 0) >= path.threshold).length
  return (
    <StudyPage title="Progress" description="Your current practice session, across concepts and review cards.">
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Steps completed" value={done + '/' + path.topics.length} />
        <KpiCard label="Cards reviewed" value={String(session.reviewed.length)} />
        <KpiCard label="Cards due today" value={String(studyFlashcards.length - session.reviewed.length)} />
      </div>
      <Card className="grid gap-4">
        <h2 className="text-lg font-semibold">{path.title}</h2>
        <Progress value={(done / path.topics.length) * 100} aria-label="Path completion" />
        <Button asChild>
          <Link to="/study/roadmap">Continue learning</Link>
        </Button>
      </Card>
      <section className="grid gap-3" aria-label="Quiz results">
        <h2 className="text-lg font-semibold">Best quiz scores</h2>
        {path.topics.map((t) => (
          <Card key={t} className="flex flex-wrap items-center justify-between gap-3">
            <span>{studySources[t].title}</span>
            <span className="text-sm text-muted-foreground">
              {session.scores[path.id + ':' + t] === undefined
                ? 'No attempts yet'
                : session.scores[path.id + ':' + t] + '%'}
            </span>
          </Card>
        ))}
      </section>
      <section className="grid gap-3" aria-label="Concept mastery">
        <h2 className="text-lg font-semibold">Concept mastery</h2>
        <p className="text-sm text-muted-foreground">
          Average of up to five recent quiz attempts per concept in this session.
        </p>
        {(Object.keys(studySources) as StudyTopic[]).map((topic) => {
          const attempts = session.history
            .filter((activity) => activity.topic === topic && activity.score !== undefined)
            .slice(0, 5)
          const mastery = attempts.length
            ? Math.round(attempts.reduce((sum, activity) => sum + activity.score!, 0) / attempts.length)
            : null
          return (
            <Card key={topic} className="grid gap-3">
              <div className="flex flex-wrap justify-between gap-2">
                <h3 className="font-medium">{studySources[topic].title}</h3>
                <span className="text-sm text-muted-foreground">
                  {mastery === null ? 'No quiz data' : mastery + '% · ' + attempts.length + ' attempts'}
                </span>
              </div>
              {mastery !== null && <Progress value={mastery} aria-label={studySources[topic].title + ' mastery'} />}
            </Card>
          )
        })}
      </section>
      <section className="grid gap-3" aria-label="Learning history">
        <h2 className="text-lg font-semibold">Learning history</h2>
        {session.history.length === 0 ? (
          <EmptyState
            title="No activity yet"
            description="Finish a quiz or review a card to see your learning history."
          />
        ) : (
          <ol className="grid gap-3">
            {session.history.map((activity) => (
              <li key={activity.id}>
                <Card className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="font-medium">{activity.label}</p>
                    <p className="text-sm text-muted-foreground">
                      {studySources[activity.topic].title} · {activity.time}
                    </p>
                  </div>
                  <span className="text-sm">{activity.result}</span>
                </Card>
              </li>
            ))}
          </ol>
        )}
      </section>
      <Button variant="outline" asChild>
        <Link to="/study/flashcards">Review today’s cards</Link>
      </Button>
    </StudyPage>
  )
}
