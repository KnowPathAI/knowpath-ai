import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Khoa (SCRUM-310)
export function QuizPage() {
  return (
    <ScaffoldPage
      title="Quiz"
      description="Answer questions and review the result."
      screens={[
        { name: 'Question', note: 'one question at a time (RadioGroup) with Progress' },
        { name: 'Result', note: 'score, explanation per answer and the source (CitationChip)' },
      ]}
      uses={['RadioGroup', 'Progress', 'CitationChip', 'Alert', 'Button']}
      doc="docs/ui/study-space.md"
    />
  )
}
