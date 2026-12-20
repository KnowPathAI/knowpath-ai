export const studySources = {
  overfitting: {
    title: 'Overfitting',
    section: 'Training and generalization',
    excerpt:
      'An overfit model learns noise or incidental patterns in training data. It can score well on training examples while performing poorly on unseen examples. Compare training and validation performance to detect this gap. Keep a final test set separate from tuning.',
  },
  regularization: {
    title: 'Regularization',
    section: 'Controlling model complexity',
    excerpt:
      'Regularization discourages excessive model complexity. L2 regularization adds a penalty based on squared weights. A stronger penalty usually shrinks weights further. Too much regularization can cause underfitting. Select its strength using validation data.',
  },
  'cross-validation': {
    title: 'Cross-validation',
    section: 'Evaluating on held-out folds',
    excerpt:
      'In k-fold cross-validation each fold serves once as validation data while the model trains on the other folds. Average the validation scores across folds. Fit preprocessing only on the training portion of each fold. Reserve a separate test set for final evaluation.',
  },
}

export type StudyTopic = keyof typeof studySources

export type StudyPath = {
  id: string
  title: string
  goal: string
  threshold: number
  topics: StudyTopic[]
}

export const studyPaths: StudyPath[] = [
  {
    id: 'generalization',
    title: 'Model generalization',
    goal: 'Recognize overfitting, control model complexity, and validate on unseen data.',
    threshold: 80,
    topics: ['overfitting', 'regularization', 'cross-validation'],
  },
  {
    id: 'evaluation',
    title: 'Reliable model evaluation',
    goal: 'Build a validation workflow and use it to recognize overfitting.',
    threshold: 80,
    topics: ['cross-validation', 'overfitting'],
  },
]

export type QuizQuestion = {
  prompt: string
  options: string[]
  correct: number
  explanation: string
}

export const studyQuizzes: Record<StudyTopic, QuizQuestion[]> = {
  overfitting: [
    {
      prompt: 'Which pattern suggests overfitting?',
      options: [
        'High training score, low validation score',
        'Low scores on both sets',
        'Similar high scores on both sets',
      ],
      correct: 0,
      explanation:
        'A large gap between training and validation performance suggests the model learned patterns that do not generalize.',
    },
    {
      prompt: 'What can an overfit model learn from the training set?',
      options: ['Only patterns that generalize', 'Noise and incidental patterns', 'Only the final test labels'],
      correct: 1,
      explanation: 'An overfit model learns noise or incidental patterns that are specific to the training data.',
    },
    {
      prompt: 'Which examples reveal whether the model generalizes?',
      options: ['Repeated training examples', 'Examples selected by the model', 'Unseen examples'],
      correct: 2,
      explanation: 'Performance on unseen examples reveals whether the learned patterns generalize.',
    },
    {
      prompt: 'Which scores should you compare to detect the gap?',
      options: [
        'Training and validation scores',
        'Two training scores from the same run',
        'Validation score and training duration',
      ],
      correct: 0,
      explanation:
        'Compare training and validation performance to see whether a training improvement carries over to held-out data.',
    },
    {
      prompt: 'When should you use the final test set?',
      options: ['To choose hyperparameters', 'For final evaluation after tuning', 'After each training batch'],
      correct: 1,
      explanation: 'Hold back the test set until final evaluation so that tuning does not take advantage of it.',
    },
  ],
  regularization: [
    {
      prompt: 'What does regularization discourage?',
      options: ['Using a validation set', 'Excessive model complexity', 'Predicting unseen examples'],
      correct: 1,
      explanation: 'Regularization discourages excessive model complexity.',
    },
    {
      prompt: 'What does the L2 penalty depend on?',
      options: ['Squared weights', 'The size of the test set', 'The number of labels'],
      correct: 0,
      explanation: 'L2 regularization adds a penalty based on squared weights.',
    },
    {
      prompt: 'What usually happens when the L2 penalty gets stronger?',
      options: ['Weights grow', 'The validation set shrinks', 'Weights shrink further'],
      correct: 2,
      explanation: 'A stronger L2 penalty usually encourages smaller weights.',
    },
    {
      prompt: 'What can too much regularization cause?',
      options: ['Underfitting', 'Data leakage', 'A larger validation set'],
      correct: 0,
      explanation: 'Too much regularization can prevent the model from learning useful patterns, causing underfitting.',
    },
    {
      prompt: 'Which data should guide the choice of regularization strength?',
      options: ['Only training rows', 'The final test set', 'Validation data'],
      correct: 2,
      explanation: 'Use validation data to select the regularization strength.',
    },
  ],
  'cross-validation': [
    {
      prompt: 'How often does each fold serve as the validation set in k-fold cross-validation?',
      options: ['Never', 'Once', 'In every run'],
      correct: 1,
      explanation: 'Each fold serves once as validation data.',
    },
    {
      prompt: 'Which folds are used for training in a given run?',
      options: ['Only the validation fold', 'All folds together', 'All folds except the validation fold'],
      correct: 2,
      explanation: 'The model trains on the other folds while one fold is held out for validation.',
    },
    {
      prompt: 'How do you summarize the validation results across folds?',
      options: ['Average the validation scores', 'Keep only the best score', 'Use the last training score'],
      correct: 0,
      explanation: 'Average the validation scores to summarize performance across the folds.',
    },
    {
      prompt: 'Where should you fit preprocessing for each fold?',
      options: ['On all examples before splitting', 'Only on the training portion', 'Only on the final test set'],
      correct: 1,
      explanation:
        'Fit preprocessing only on the training portion to keep information from the held-out fold out of training.',
    },
    {
      prompt: 'What dataset should remain separate for the final evaluation?',
      options: ['The validation fold from the first run', 'The combined training folds', 'A held-out test set'],
      correct: 2,
      explanation: 'Keep a separate held-out test set for final evaluation.',
    },
  ],
}

export const studyFlashcards = [
  {
    id: 'gap',
    topic: 'overfitting',
    front: 'What pattern in training and validation scores suggests overfitting?',
    back: 'A high training score and a much lower validation score.',
  },
  {
    id: 'l2',
    topic: 'regularization',
    front: 'What does L2 regularization penalize?',
    back: 'It adds a penalty based on the squared model weights.',
  },
  {
    id: 'folds',
    topic: 'cross-validation',
    front: 'How often is each fold held out in k-fold cross-validation?',
    back: 'Each fold is held out for validation once while the other folds are used for training.',
  },
] satisfies { id: string; topic: StudyTopic; front: string; back: string }[]

export const feynmanExample = {
  topic: 'overfitting',
  prompt: 'Explain what overfitting is, how it affects unseen examples, and how you would identify it.',
  answer:
    'An overfit model learns noise in the training data. That usually makes it perform better on unseen examples.',
  feedback: [
    {
      label: 'Correct',
      title: 'Training noise',
      text: 'You identified that an overfit model learns noise in the training data.',
    },
    {
      label: 'Missing',
      title: 'How to detect it',
      text: 'Compare training and validation scores to look for a generalization gap.',
    },
    {
      label: 'Incorrect',
      title: 'Unseen examples',
      text: 'An overfit model often performs worse on unseen examples, even when its training score is high.',
    },
  ],
} as const

export const memoryLayers = ['events', 'insights', 'profile'] as const
export type MemoryLayer = (typeof memoryLayers)[number]

export type MemoryEntry = {
  id: string
  layer: MemoryLayer
  title: string
  text: string
  evidence: string[]
  edited?: boolean
}

export const studyMemory: MemoryEntry[] = [
  {
    id: 'quiz-gap',
    layer: 'events',
    title: 'Overfitting quiz',
    text: 'Confused training and validation performance on a practice question.',
    evidence: [],
  },
  {
    id: 'l2-review',
    layer: 'events',
    title: 'L2 flashcard review',
    text: 'Recalled that the L2 penalty depends on squared weights.',
    evidence: [],
  },
  {
    id: 'generalization-gap',
    layer: 'insights',
    title: 'Review the generalization gap',
    text: 'Practice identifying when a strong training score hides poor validation performance.',
    evidence: ['quiz-gap'],
  },
  {
    id: 'learning-focus',
    layer: 'profile',
    title: 'Current learning focus',
    text: 'Start with generalization and use regularization examples as a refresher.',
    evidence: ['quiz-gap', 'l2-review'],
  },
]
