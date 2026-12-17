import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Khoa (SCRUM-310)
export function FlashcardsPage() {
  return (
    <ScaffoldPage
      title="Flashcards"
      description="Review cards with spaced repetition."
      screens={[
        { name: 'Card review', note: 'flip card, then Again, Hard, Good, Easy' },
        { name: 'Today queue', note: 'how many cards are left today' },
      ]}
      uses={['Card', 'Button', 'Progress', 'EmptyState']}
      doc="docs/ui/study-space.md"
    />
  )
}
