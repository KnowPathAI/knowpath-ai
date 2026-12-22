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

export type PathKind = 'concept' | 'entity' | 'source' | 'query' | 'overview'

export type StudyPath = {
  id: string
  title: string
  goal: string
  threshold: number
  topics: StudyTopic[]
  category: string
  level: 'Beginner' | 'Intermediate'
  minutes: number
  kind: PathKind
  cover?: string
}

export const studyPaths: StudyPath[] = [
  {
    id: 'generalization',
    title: 'Model generalization',
    goal: 'Recognize overfitting, control model complexity, and validate on unseen data.',
    threshold: 80,
    topics: ['overfitting', 'regularization', 'cross-validation'],
    category: 'Machine learning',
    level: 'Intermediate',
    minutes: 45,
    kind: 'concept',
  },
  {
    id: 'evaluation',
    title: 'Reliable model evaluation',
    goal: 'Build a validation workflow and use it to recognize overfitting.',
    threshold: 80,
    topics: ['cross-validation', 'overfitting'],
    category: 'Evaluation',
    level: 'Intermediate',
    minutes: 30,
    kind: 'query',
  },
  {
    id: 'validation-basics',
    title: 'Validation in practice',
    goal: 'Hold data out, score it honestly, and tune regularization without peeking at the test set.',
    threshold: 80,
    topics: ['cross-validation', 'regularization'],
    category: 'Evaluation',
    level: 'Beginner',
    minutes: 25,
    kind: 'entity',
  },
  {
    id: 'basics',
    title: 'Overfitting in 10 minutes',
    goal: 'A short first pass: what overfitting is and how to spot it.',
    threshold: 80,
    topics: ['overfitting'],
    category: 'Fundamentals',
    level: 'Beginner',
    minutes: 10,
    kind: 'source',
  },
]

// Mock progress so the screens show different states: one path completed, one half done, the rest not started.
export const studySeedScores: Record<string, number> = {
  'evaluation:cross-validation': 90,
  'evaluation:overfitting': 85,
  'validation-basics:cross-validation': 85,
}

// Wiki pages a learner can pick from when creating a path.
export const studyLibrary: { group: string; topics: StudyTopic[] }[] = [
  { group: 'Concepts', topics: ['overfitting', 'regularization', 'cross-validation'] },
]

export type QuizQuestion =
  | { type: 'choice'; prompt: string; options: string[]; correct: number; explanation: string }
  | { type: 'truefalse'; prompt: string; answer: boolean; explanation: string }
  | { type: 'fill'; prompt: string; answers: string[]; explanation: string }
  | { type: 'match'; prompt: string; pairs: { term: string; definition: string }[]; explanation: string }

export const studyQuizzes: Record<StudyTopic, QuizQuestion[]> = {
  overfitting: [
    {
      type: 'choice',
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
      type: 'truefalse',
      prompt: 'An overfit model usually performs better on unseen examples than on its training data.',
      answer: false,
      explanation: 'An overfit model often performs worse on unseen examples, even when its training score is high.',
    },
    {
      type: 'choice',
      prompt: 'Which examples reveal whether the model generalizes?',
      options: ['Repeated training examples', 'Examples selected by the model', 'Unseen examples'],
      correct: 2,
      explanation: 'Performance on unseen examples reveals whether the learned patterns generalize.',
    },
    {
      type: 'fill',
      prompt: 'Compare training and ____ scores to detect the generalization gap.',
      answers: ['validation'],
      explanation:
        'Compare training and validation performance to see whether a training improvement carries over to held-out data.',
    },
    {
      type: 'match',
      prompt: 'Match each score or dataset with what it is for.',
      pairs: [
        { term: 'Training score', definition: 'Measured on examples the model learned from' },
        { term: 'Validation score', definition: 'Measured on held-out data used for tuning' },
        { term: 'Test set', definition: 'Kept back for the final evaluation' },
      ],
      explanation: 'Hold back the test set until final evaluation so that tuning does not take advantage of it.',
    },
  ],
  regularization: [
    {
      type: 'choice',
      prompt: 'What does regularization discourage?',
      options: ['Using a validation set', 'Excessive model complexity', 'Predicting unseen examples'],
      correct: 1,
      explanation: 'Regularization discourages excessive model complexity.',
    },
    {
      type: 'truefalse',
      prompt: 'A stronger L2 penalty usually makes the weights larger.',
      answer: false,
      explanation: 'A stronger L2 penalty usually shrinks the weights further.',
    },
    {
      type: 'choice',
      prompt: 'What does the L2 penalty depend on?',
      options: ['Squared weights', 'The size of the test set', 'The number of labels'],
      correct: 0,
      explanation: 'L2 regularization adds a penalty based on squared weights.',
    },
    {
      type: 'fill',
      prompt: 'Too much regularization can cause ____.',
      answers: ['underfitting'],
      explanation: 'Too much regularization can prevent the model from learning useful patterns, causing underfitting.',
    },
    {
      type: 'match',
      prompt: 'Match each idea with what it means.',
      pairs: [
        { term: 'L2 penalty', definition: 'Based on squared weights' },
        { term: 'Stronger penalty', definition: 'Shrinks weights further' },
        { term: 'Validation data', definition: 'Used to select the strength' },
      ],
      explanation: 'Use validation data to select the regularization strength.',
    },
  ],
  'cross-validation': [
    {
      type: 'choice',
      prompt: 'How often does each fold serve as the validation set in k-fold cross-validation?',
      options: ['Never', 'Once', 'In every run'],
      correct: 1,
      explanation: 'Each fold serves once as validation data.',
    },
    {
      type: 'truefalse',
      prompt: 'You should fit preprocessing on all examples before splitting them into folds.',
      answer: false,
      explanation:
        'Fit preprocessing only on the training portion of each fold, so nothing from the held-out fold leaks into training.',
    },
    {
      type: 'choice',
      prompt: 'Which folds are used for training in a given run?',
      options: ['Only the validation fold', 'All folds together', 'All folds except the validation fold'],
      correct: 2,
      explanation: 'The model trains on the other folds while one fold is held out for validation.',
    },
    {
      type: 'fill',
      prompt: 'Average the validation ____ across the folds.',
      answers: ['scores', 'score'],
      explanation: 'Average the validation scores to summarize performance across the folds.',
    },
    {
      type: 'match',
      prompt: 'Match each part of cross-validation with its role.',
      pairs: [
        { term: 'k-fold', definition: 'Each fold is held out once' },
        { term: 'Training portion', definition: 'Where preprocessing is fit' },
        { term: 'Test set', definition: 'Reserved for the final evaluation' },
      ],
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
    id: 'noise',
    topic: 'overfitting',
    front: 'What can an overfit model learn from the training data?',
    back: 'Noise and incidental patterns that do not generalize.',
  },
  {
    id: 'testset',
    topic: 'overfitting',
    front: 'When should you use the final test set?',
    back: 'Only for the final evaluation, after tuning is finished.',
  },
  {
    id: 'l2',
    topic: 'regularization',
    front: 'What does L2 regularization penalize?',
    back: 'It adds a penalty based on the squared model weights.',
  },
  {
    id: 'strength',
    topic: 'regularization',
    front: 'How do you choose the regularization strength?',
    back: 'Select it using validation data.',
  },
  {
    id: 'underfit',
    topic: 'regularization',
    front: 'What can too much regularization cause?',
    back: 'Underfitting: the model cannot learn useful patterns.',
  },
  {
    id: 'folds',
    topic: 'cross-validation',
    front: 'How often is each fold held out in k-fold cross-validation?',
    back: 'Once. Each fold is validation data one time while the others train the model.',
  },
  {
    id: 'average',
    topic: 'cross-validation',
    front: 'How do you summarize scores across folds?',
    back: 'Average the validation scores.',
  },
  {
    id: 'preprocess',
    topic: 'cross-validation',
    front: 'Where should preprocessing be fit in each fold?',
    back: 'Only on the training portion of that fold.',
  },
] satisfies { id: string; topic: StudyTopic; front: string; back: string }[]

export type FeynmanFeedback = { label: 'Correct' | 'Missing' | 'Incorrect'; title: string; text: string }

export const feynmanTopics: Record<StudyTopic, { prompt: string; answer: string; feedback: FeynmanFeedback[] }> = {
  overfitting: {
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
  },
  regularization: {
    prompt: 'Explain what regularization does, what a stronger penalty changes, and how you choose its strength.',
    answer: 'Regularization discourages complex models. A stronger penalty usually makes the weights larger.',
    feedback: [
      {
        label: 'Correct',
        title: 'Limiting complexity',
        text: 'You said regularization discourages excessive model complexity.',
      },
      {
        label: 'Missing',
        title: 'Choosing the strength',
        text: 'Mention that validation data is used to select the strength.',
      },
      {
        label: 'Incorrect',
        title: 'Stronger penalty',
        text: 'A stronger L2 penalty usually shrinks the weights further, not larger.',
      },
    ],
  },
  'cross-validation': {
    prompt: 'Explain how k-fold cross-validation works and how to avoid leaking information between folds.',
    answer:
      'Each fold is validation data once and I average the scores. I fit preprocessing on all the data first so it stays consistent.',
    feedback: [
      {
        label: 'Correct',
        title: 'Rotating folds',
        text: 'Each fold serves once as validation data and the scores are averaged.',
      },
      {
        label: 'Missing',
        title: 'Final test set',
        text: 'Keep a separate held-out test set for the final evaluation.',
      },
      {
        label: 'Incorrect',
        title: 'Preprocessing',
        text: 'Fit preprocessing only on the training portion of each fold.',
      },
    ],
  },
}

// Mock learner data for the Home screen: 7 days, Monday first.
export const studyStreak = { days: 4, week: [true, true, true, true, false, false, false], today: 3 }

// Names shown in the path library, so every deck, quiz and exercise has its own title.
export const studyLibraryNames: Record<StudyTopic, { cards: string; quiz: string; explain: string }> = {
  overfitting: {
    cards: 'Overfitting key terms',
    quiz: 'Spot the overfit model',
    explain: 'Explain the generalization gap',
  },
  regularization: {
    cards: 'Regularization essentials',
    quiz: 'L1, L2 and model complexity',
    explain: 'Explain why a penalty helps',
  },
  'cross-validation': {
    cards: 'Cross-validation vocabulary',
    quiz: 'Folds and honest scores',
    explain: 'Explain k-fold in plain words',
  },
}

// Sources a learner can build a path from: single wiki pages, a cluster of pages, or a whole document such as a book.
export type StudySourceOption = {
  id: string
  kind: 'page' | 'cluster' | 'document'
  title: string
  meta: string
  topics: StudyTopic[]
}

export const studySourceOptions: StudySourceOption[] = [
  { id: 'page-overfitting', kind: 'page', title: 'Overfitting', meta: 'Wiki page · Concepts', topics: ['overfitting'] },
  {
    id: 'page-regularization',
    kind: 'page',
    title: 'Regularization',
    meta: 'Wiki page · Concepts',
    topics: ['regularization'],
  },
  {
    id: 'page-cross-validation',
    kind: 'page',
    title: 'Cross-validation',
    meta: 'Wiki page · Concepts',
    topics: ['cross-validation'],
  },
  {
    id: 'cluster-generalization',
    kind: 'cluster',
    title: 'Generalization',
    meta: 'Graph cluster · 2 pages',
    topics: ['overfitting', 'regularization'],
  },
  {
    id: 'cluster-evaluation',
    kind: 'cluster',
    title: 'Model evaluation',
    meta: 'Graph cluster · 2 pages',
    topics: ['cross-validation', 'overfitting'],
  },
  {
    id: 'doc-isl',
    kind: 'document',
    title: 'An Introduction to Statistical Learning',
    meta: 'Book · PDF · 3 chapters compiled',
    topics: ['overfitting', 'regularization', 'cross-validation'],
  },
  {
    id: 'doc-lecture',
    kind: 'document',
    title: 'Week 4 lecture: model selection',
    meta: 'Slides · 42 pages',
    topics: ['regularization', 'cross-validation'],
  },
]

// What the learner did recently, for the Home screen. `at` is minutes ago in the seed, turned into a time on load.
export type StudyActivity = {
  id: string
  kind: 'cards' | 'quiz' | 'explain'
  pathId: string
  topic: StudyTopic
  name: string
  detail: string
  at: number
  itemId?: string
}

const minutesAgo = (minutes: number) => Date.now() - minutes * 60_000

export const studyActivitySeed: StudyActivity[] = [
  {
    id: 'a1',
    kind: 'quiz',
    pathId: 'validation-basics',
    topic: 'cross-validation',
    name: 'Folds and honest scores',
    detail: 'Scored 85%',
    at: minutesAgo(40),
  },
  {
    id: 'a2',
    kind: 'cards',
    pathId: 'validation-basics',
    topic: 'regularization',
    name: 'Regularization essentials',
    detail: 'Viewed 2 of 3 cards',
    at: minutesAgo(60 * 5),
  },
  {
    id: 'a3',
    kind: 'explain',
    pathId: 'evaluation',
    topic: 'overfitting',
    name: 'Explain the generalization gap',
    detail: 'Viewed sample feedback',
    at: minutesAgo(60 * 26),
  },
]
