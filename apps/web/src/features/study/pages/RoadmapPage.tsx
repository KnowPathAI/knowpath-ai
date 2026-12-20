import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { studyPaths, studySources } from '@/mocks/study'
import { StudyPage } from '../StudyPage'
import { StudySource } from '../StudySource'
import { useStudy } from '../StudySession'
export function RoadmapPage() {
  const session = useStudy()
  const path = studyPaths.find((p) => p.id === session.path)!
  return (
    <StudyPage title="Roadmap" description="Complete each concept with a quiz score of at least 80%.">
      <div className="grid gap-4 sm:grid-cols-2">
        {studyPaths.map((p) => (
          <Card key={p.id}>
            <h2 className="font-semibold">{p.title}</h2>
            <p className="my-3 text-sm text-muted-foreground">{p.goal}</p>
            <Button variant="outline" onClick={() => session.choosePath(p.id)}>
              {p.id === path.id ? 'Selected path' : 'Choose path'}
            </Button>
          </Card>
        ))}
      </div>
      <section aria-label="Path steps" className="grid gap-4">
        {path.topics.map((topic, index) => {
          const done = (session.scores[path.id + ':' + topic] ?? 0) >= path.threshold
          const locked = path.topics
            .slice(0, index)
            .some((t) => (session.scores[path.id + ':' + t] ?? 0) < path.threshold)
          return (
            <Card key={topic} className="grid gap-3">
              <div className="flex flex-wrap justify-between gap-3">
                <h2 className="font-semibold">
                  {index + 1}. {studySources[topic].title}
                </h2>
                <Badge tone={done ? 'success' : 'neutral'}>{done ? 'Completed' : locked ? 'Locked' : 'Ready'}</Badge>
              </div>
              <StudySource topic={topic} />
              {locked ? (
                <Button variant="outline" disabled>
                  Complete the previous step
                </Button>
              ) : (
                <Button variant={done ? 'outline' : 'primary'} asChild>
                  <Link to={'/study/quiz?topic=' + topic}>{done ? 'Practice again' : 'Start quiz'}</Link>
                </Button>
              )}
            </Card>
          )
        })}
      </section>
    </StudyPage>
  )
}
