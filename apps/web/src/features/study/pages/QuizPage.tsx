import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Alert } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioItem } from '@/components/ui/radio-group'
import { studyPaths, studyQuizzes, type StudyTopic } from '@/mocks/study'
import { StudyPage } from '../StudyPage'
import { StudySource } from '../StudySource'
import { useStudy } from '../StudySession'
export function QuizPage() {
  const session = useStudy()
  const [params] = useSearchParams()
  const path = studyPaths.find((p) => p.id === session.path)!
  const topic = path.topics.find((t) => t === params.get('topic')) ?? path.topics[0]
  const locked = path.topics
    .slice(0, path.topics.indexOf(topic))
    .some((t) => (session.scores[path.id + ':' + t] ?? 0) < path.threshold)
  return (
    <StudyPage title="Quiz" description="Five questions. One correct answer per question.">
      {locked ? (
        <Alert tone="warning" title="This step is locked">
          <Link to="/study/roadmap">Complete the previous step in your roadmap.</Link>
        </Alert>
      ) : (
        <Attempt
          key={path.id + topic}
          topic={topic}
          finish={(score) => session.recordScore(path.id + ':' + topic, score)}
        />
      )}
    </StudyPage>
  )
}
function Attempt({ topic, finish }: { topic: StudyTopic; finish: (score: number) => void }) {
  const questions = studyQuizzes[topic]
  const [answers, setAnswers] = useState<number[]>([])
  const [index, setIndex] = useState(0)
  const [done, setDone] = useState(false)
  const question = questions[index]
  const score = answers.filter((a, i) => a === questions[i].correct).length * 20
  if (done)
    return (
      <div className="grid gap-4">
        <Alert tone={score >= 80 ? 'success' : 'warning'} title={score >= 80 ? 'Step complete' : 'Keep practicing'}>
          {score}% · {score >= 80 ? 'Next step unlocked.' : 'Reach 80% to unlock the next step.'}
        </Alert>
        {questions.map((q, i) => (
          <Card key={q.prompt}>
            <h2 className="font-semibold">{q.prompt}</h2>
            <p className="my-2 text-sm">Your answer · {q.options[answers[i]]}</p>
            <p className="text-sm text-muted-foreground">{q.explanation}</p>
            <StudySource topic={topic} />
          </Card>
        ))}
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/study/roadmap">Back to roadmap</Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setAnswers([])
              setIndex(0)
              setDone(false)
            }}
          >
            Try quiz again
          </Button>
        </div>
      </div>
    )
  return (
    <Card className="grid gap-5">
      <p className="text-sm text-muted-foreground">Question {index + 1} of 5</p>
      <Progress value={(index + 1) * 20} aria-label="Quiz progress" />
      <h2 className="text-xl font-semibold">{question.prompt}</h2>
      <RadioGroup
        aria-label="Answer"
        value={answers[index]?.toString() ?? ''}
        onValueChange={(v) =>
          setAnswers((old) => {
            const next = [...old]
            next[index] = Number(v)
            return next
          })
        }
      >
        {question.options.map((option, i) => (
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4" key={option}>
            <RadioItem value={String(i)} />
            {option}
          </label>
        ))}
      </RadioGroup>
      <div className="flex flex-wrap justify-between gap-3">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Previous
        </Button>
        <Button
          disabled={answers[index] === undefined}
          onClick={() => {
            if (index === 4) {
              finish(score)
              setDone(true)
            } else setIndex(index + 1)
          }}
        >
          {index === 4 ? 'Finish quiz' : 'Next question'}
        </Button>
      </div>
    </Card>
  )
}
