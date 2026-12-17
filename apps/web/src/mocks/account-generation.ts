import type { PageKind } from '@/types/kb'

export type Role = 'owner' | 'editor' | 'viewer'
export type Member = {
  id: string
  name: string
  email: string
  role: Role
  status: 'active' | 'pending'
}

export const workspaceInfo = {
  name: 'Machine Learning 101',
  description: 'Lecture notes, textbook chapters and exam material for CS-314.',
}

export const initialMembers: Member[] = [
  { id: 'm1', name: 'Nguyen Huu Minh Tuan', email: 'tuan@example.edu', role: 'owner', status: 'active' },
  { id: 'm2', name: 'Pham Dang Khoa', email: 'khoa@example.edu', role: 'editor', status: 'active' },
  { id: 'm3', name: 'Tu Phuc Nguyen', email: 'nguyen@example.edu', role: 'viewer', status: 'active' },
  { id: 'm4', name: 'Hai Dang', email: 'dang@example.edu', role: 'editor', status: 'pending' },
]

export type WikiSourcePage = { id: string; title: string; kind: PageKind; group: string; description: string }

export const wikiSourcePages: WikiSourcePage[] = [
  {
    id: 'overfitting',
    title: 'Overfitting',
    kind: 'concept',
    group: 'Concepts',
    description: 'Why models memorize noise and how to spot it.',
  },
  {
    id: 'regularization',
    title: 'Regularization',
    kind: 'concept',
    group: 'Concepts',
    description: 'Penalties that keep model weights small.',
  },
  {
    id: 'bias-variance',
    title: 'Bias-variance tradeoff',
    kind: 'concept',
    group: 'Concepts',
    description: 'Underfitting versus overfitting.',
  },
  {
    id: 'cross-validation',
    title: 'Cross-validation',
    kind: 'concept',
    group: 'Concepts',
    description: 'Estimating generalization with k folds.',
  },
  {
    id: 'dropout',
    title: 'Dropout',
    kind: 'entity',
    group: 'Entities',
    description: 'Randomly dropping units during training.',
  },
  {
    id: 'l2',
    title: 'L2 regularization',
    kind: 'entity',
    group: 'Entities',
    description: 'Weight decay on squared weights.',
  },
  {
    id: 'gradient-descent',
    title: 'Gradient descent',
    kind: 'concept',
    group: 'Concepts',
    description: 'Iterative minimization of the loss.',
  },
  {
    id: 'src-lecture3',
    title: 'lecture-03-generalization.pdf',
    kind: 'source',
    group: 'Sources',
    description: '42 pages, parsed.',
  },
]

export type DeckSlide = {
  id: string
  title: string
  bullets: string[]
  notes: string
  citations: number[]
}

export const deckCitations = [
  {
    n: 1,
    source: 'lecture-03-generalization.pdf',
    page: 7,
    quote: 'A model that fits the noise in the training set generalizes poorly.',
  },
  {
    n: 2,
    source: 'textbook-ch4-regularization.pdf',
    page: 112,
    quote: 'L2 regularization adds the squared norm of the weights to the loss.',
  },
  {
    n: 3,
    source: 'lecture-03-generalization.pdf',
    page: 15,
    quote: 'Dropout randomly zeroes activations with probability p during training.',
  },
  {
    n: 4,
    source: 'textbook-ch4-regularization.pdf',
    page: 121,
    quote: 'k-fold cross-validation averages validation error over k splits.',
  },
]

export const deckSlides: DeckSlide[] = [
  {
    id: 's1',
    title: 'Overfitting and generalization',
    bullets: [
      'A model that memorizes training data fails on new data',
      'Training error keeps falling while validation error rises',
      'The goal is low error on unseen examples',
    ],
    notes: 'Open with the gap between training and validation curves. Ask the class which curve they would trust.',
    citations: [1],
  },
  {
    id: 's2',
    title: 'Spotting overfitting',
    bullets: [
      'Large gap between training and validation accuracy',
      'Very large weights are often a warning sign',
      'Learning curves flatten for validation and keep improving for training',
    ],
    notes: 'Show the learning curve figure from lecture 3. Point at the divergence after epoch 30.',
    citations: [1],
  },
  {
    id: 's3',
    title: 'The bias-variance tradeoff',
    bullets: [
      'High bias: the model is too simple (underfitting)',
      'High variance: the model is too flexible (overfitting)',
      'Pick complexity where validation error is lowest',
    ],
    notes: 'Use the dartboard analogy. Keep this slide under two minutes.',
    citations: [1],
  },
  {
    id: 's4',
    title: 'L2 regularization',
    bullets: [
      'Adds the squared norm of the weights to the loss',
      'Shrinks weights toward zero without removing them',
      'Strength is controlled by one coefficient, lambda',
    ],
    notes: 'Write the loss on the board: data term plus lambda times the squared norm.',
    citations: [2],
  },
  {
    id: 's5',
    title: 'Dropout',
    bullets: [
      'Randomly zero activations with probability p while training',
      'Forces units to work without relying on one another',
      'Switched off at inference time, with activations rescaled',
    ],
    notes: 'Mention that dropout behaves like averaging many thinned networks.',
    citations: [3],
  },
  {
    id: 's6',
    title: 'Choosing hyperparameters',
    bullets: [
      'Hold out a validation set, never tune on the test set',
      'k-fold cross-validation averages validation error over k splits',
      'Report the final score once, on the test set',
    ],
    notes: 'Stress the rule: the test set is used once. Link back to the previous slides.',
    citations: [4],
  },
  {
    id: 's7',
    title: 'Putting it together',
    bullets: [
      'Start simple, then add capacity while validation improves',
      'Add regularization or dropout when the gap opens',
      'Confirm with cross-validation before the final run',
    ],
    notes: 'Walk through the checklist as a recipe students can reuse in the lab.',
    citations: [2, 3, 4],
  },
  {
    id: 's8',
    title: 'Key takeaways',
    bullets: [
      'Generalization, not training error, is the target',
      'Regularization and dropout reduce variance',
      'Validation data keeps the estimate honest',
    ],
    notes: 'Close with the three takeaways and point to the reading list.',
    citations: [1, 2],
  },
]

export type DeckSummary = { id: string; title: string; slides: number; updated: string; narrationSec: number }

export const decks: DeckSummary[] = [
  {
    id: 'deck-overfitting',
    title: 'Overfitting and regularization',
    slides: 8,
    updated: 'Dec 17, 2026',
    narrationSec: 262,
  },
  {
    id: 'deck-optimization',
    title: 'Gradient descent in practice',
    slides: 12,
    updated: 'Dec 15, 2026',
    narrationSec: 418,
  },
  { id: 'deck-evaluation', title: 'Evaluating models', slides: 10, updated: 'Dec 12, 2026', narrationSec: 341 },
]

export const voices = [
  { id: 'vi-hoaimy', label: 'Tiếng Việt, HoaiMy (female)' },
  { id: 'vi-namminh', label: 'Tiếng Việt, NamMinh (male)' },
  { id: 'en-jenny', label: 'English, Jenny (female)' },
  { id: 'en-guy', label: 'English, Guy (male)' },
]

export type Cue = { start: number; end: number; text: string }

export const videoCues: Cue[] = [
  { start: 0, end: 6, text: 'A model that memorizes training data fails on new data.' },
  { start: 6, end: 13, text: 'Watch the gap between training and validation error.' },
  { start: 13, end: 21, text: 'Too simple means high bias. Too flexible means high variance.' },
  { start: 21, end: 29, text: 'L2 regularization shrinks the weights toward zero.' },
  { start: 29, end: 37, text: 'Dropout randomly switches units off while training.' },
  { start: 37, end: 45, text: 'Tune on validation data and test only once.' },
]

export type PublicBlock = { type: 'h2' | 'p' | 'ul'; text?: string; items?: string[] }
export type PublicPage = { id: string; title: string; kind: PageKind; blocks: PublicBlock[] }
export type PublicWiki =
  | { status: 'ready'; title: string; owner: string; updated: string; pages: PublicPage[] }
  | { status: 'pending' | 'disabled'; title: string }

export const publicWikis: Record<string, PublicWiki> = {
  'overfitting-guide': {
    status: 'ready',
    title: 'Machine Learning 101',
    owner: 'Nguyen Huu Minh Tuan',
    updated: 'Dec 16, 2026',
    pages: [
      {
        id: 'overview',
        title: 'Course overview',
        kind: 'overview',
        blocks: [
          {
            type: 'p',
            text: 'This wiki collects the core ideas of the course: how models generalize, why they overfit, and the tools we use to control that.',
          },
          { type: 'h2', text: 'Start here' },
          { type: 'ul', items: ['Overfitting', 'Regularization', 'Cross-validation'] },
        ],
      },
      {
        id: 'overfitting',
        title: 'Overfitting',
        kind: 'concept',
        blocks: [
          {
            type: 'p',
            text: 'Overfitting happens when a model learns the noise in the training set instead of the pattern behind it.',
          },
          { type: 'h2', text: 'Signs' },
          {
            type: 'ul',
            items: [
              'Training error is far below validation error',
              'Validation error rises while training error keeps falling',
              'Small changes in the data change the model a lot',
            ],
          },
          { type: 'h2', text: 'Remedies' },
          {
            type: 'p',
            text: 'More data, a simpler model, regularization, dropout and early stopping all reduce overfitting.',
          },
        ],
      },
      {
        id: 'regularization',
        title: 'Regularization',
        kind: 'concept',
        blocks: [
          { type: 'p', text: 'Regularization adds a penalty on model complexity to the training objective.' },
          { type: 'ul', items: ['L2 shrinks weights', 'L1 pushes weights to zero', 'Dropout thins the network'] },
        ],
      },
      {
        id: 'dropout',
        title: 'Dropout',
        kind: 'entity',
        blocks: [
          {
            type: 'p',
            text: 'Dropout randomly zeroes a fraction of activations during training, so units cannot rely on each other.',
          },
        ],
      },
      {
        id: 'cross-validation',
        title: 'Cross-validation',
        kind: 'concept',
        blocks: [
          {
            type: 'p',
            text: 'k-fold cross-validation splits the data into k parts, trains on k-1 and validates on the rest, then averages the result.',
          },
        ],
      },
    ],
  },
  'draft-notes': { status: 'pending', title: 'Draft notes' },
  'old-notes': { status: 'disabled', title: 'Old lecture notes' },
}

export const demoPublicSlugs = [
  { slug: 'overfitting-guide', label: 'Shared wiki' },
  { slug: 'draft-notes', label: 'Waiting for moderation (403)' },
  { slug: 'old-notes', label: 'Sharing turned off (410)' },
  { slug: 'missing-link', label: 'Unknown link (404)' },
]
