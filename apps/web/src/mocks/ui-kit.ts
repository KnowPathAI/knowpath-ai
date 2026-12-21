export const resourceOptions = [
  {
    id: 'lecture',
    title: 'Machine learning lecture',
    description: 'Foundations, examples and review questions.',
    group: 'Course notes',
  },
  { id: 'regularization', title: 'Regularization', description: 'L1, L2 and dropout.', group: 'Wiki pages' },
  { id: 'evaluation', title: 'Model evaluation', description: 'Metrics and cross-validation.', group: 'Wiki pages' },
  {
    id: 'restricted',
    title: 'Restricted research notes',
    description: 'Unavailable in this workspace.',
    group: 'Research',
    disabled: true,
  },
]

export const tableSources = Array.from({ length: 16 }, (_, index) => ({
  id: String(index + 1),
  name: `Lecture ${String(index + 1).padStart(2, '0')}.pdf`,
  type: index % 2 === 0 ? 'PDF' : 'Markdown',
  pages: index + 3,
}))

export const sampleNote =
  '# Regularization\n\nRegularization helps a model generalize beyond its training data.\n\n- L1 encourages sparse weights.\n- L2 discourages large weights.\n- Dropout reduces dependence on individual neurons.'
