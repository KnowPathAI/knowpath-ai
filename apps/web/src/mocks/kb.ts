import type { PageKind, SourceStatus } from '@/types/kb'

export type WikiPage = { id: string; title: string; kind: PageKind; links: string[] }

export const wikiPages: WikiPage[] = [
  {
    id: 'overview',
    title: 'Project Overview',
    kind: 'overview',
    links: ['overfitting', 'neural-network', 'loss-function'],
  },
  {
    id: 'overfitting',
    title: 'Overfitting',
    kind: 'concept',
    links: ['regularization', 'bias-variance', 'cross-validation', 'dropout'],
  },
  { id: 'regularization', title: 'Regularization', kind: 'concept', links: ['l2', 'dropout', 'overfitting'] },
  { id: 'bias-variance', title: 'Bias-variance tradeoff', kind: 'concept', links: ['overfitting', 'cross-validation'] },
  {
    id: 'gradient-descent',
    title: 'Gradient descent',
    kind: 'concept',
    links: ['learning-rate', 'loss-function', 'backprop'],
  },
  { id: 'cross-validation', title: 'Cross-validation', kind: 'concept', links: ['training-set', 'test-set'] },
  { id: 'neural-network', title: 'Neural network', kind: 'entity', links: ['backprop', 'dropout', 'loss-function'] },
  { id: 'backprop', title: 'Backpropagation', kind: 'entity', links: ['gradient-descent', 'neural-network'] },
  { id: 'dropout', title: 'Dropout', kind: 'entity', links: ['regularization', 'neural-network'] },
  { id: 'l2', title: 'L2 regularization', kind: 'entity', links: ['regularization', 'loss-function'] },
  { id: 'learning-rate', title: 'Learning rate', kind: 'entity', links: ['gradient-descent'] },
  { id: 'loss-function', title: 'Loss function', kind: 'entity', links: ['gradient-descent', 'l2'] },
  { id: 'training-set', title: 'Training set', kind: 'entity', links: ['cross-validation'] },
  { id: 'test-set', title: 'Test set', kind: 'entity', links: ['cross-validation'] },
  {
    id: 'src-lecture3',
    title: 'lecture-03-generalization.pdf',
    kind: 'source',
    links: ['overfitting', 'bias-variance', 'cross-validation'],
  },
  {
    id: 'src-ch4',
    title: 'textbook-ch4-regularization.pdf',
    kind: 'source',
    links: ['regularization', 'l2', 'dropout'],
  },
  {
    id: 'src-ch7',
    title: 'textbook-ch7-optimization.pdf',
    kind: 'source',
    links: ['gradient-descent', 'learning-rate'],
  },
  { id: 'q-dropout', title: 'Vì sao dropout giảm overfitting?', kind: 'query', links: ['dropout', 'overfitting'] },
]

export const backlinksOf = (id: string) => wikiPages.filter((p) => p.links.includes(id))

export type SourceItem = {
  id: string
  name: string
  type: 'PDF' | 'Slide' | 'Video' | 'Web'
  status: SourceStatus
  pages: number
  updated: string
  chunks: number
  language: string
}

export const sources: SourceItem[] = [
  {
    id: 's1',
    name: 'lecture-03-generalization.pdf',
    type: 'PDF',
    status: 'ready',
    pages: 42,
    updated: '14/12/2026',
    chunks: 188,
    language: 'English',
  },
  {
    id: 's2',
    name: 'textbook-ch4-regularization.pdf',
    type: 'PDF',
    status: 'ready',
    pages: 36,
    updated: '14/12/2026',
    chunks: 151,
    language: 'English',
  },
  {
    id: 's3',
    name: 'textbook-ch7-optimization.pdf',
    type: 'PDF',
    status: 'parsing',
    pages: 58,
    updated: '15/12/2026',
    chunks: 0,
    language: 'English',
  },
  {
    id: 's4',
    name: 'week5-slides.pptx',
    type: 'Slide',
    status: 'pending',
    pages: 31,
    updated: '15/12/2026',
    chunks: 0,
    language: 'Tiếng Việt',
  },
  {
    id: 's5',
    name: 'Backprop explained (video)',
    type: 'Video',
    status: 'failed',
    pages: 0,
    updated: '13/12/2026',
    chunks: 0,
    language: 'English',
  },
]

export type ChatTurn =
  { role: 'user'; text: string } | { role: 'assistant'; blocks: Array<{ text: string; cites?: number[] }> }

export const chat: ChatTurn[] = [
  { role: 'user', text: 'Dropout giúp giảm overfitting bằng cách nào?' },
  {
    role: 'assistant',
    blocks: [
      {
        text: 'Dropout tắt ngẫu nhiên một phần nơ-ron trong mỗi bước huấn luyện, nên mạng không thể dựa vào một nơ-ron cụ thể. Điều này buộc các nơ-ron học đặc trưng hữu ích độc lập với nhau.',
        cites: [1],
      },
      {
        text: 'Khi suy luận, toàn bộ nơ-ron được bật lại và trọng số được co theo tỉ lệ giữ. Kết quả giống một tập hợp rất nhiều mạng con, vì vậy phương sai giảm.',
        cites: [2, 3],
      },
    ],
  },
]

export type Citation = { id: number; source: string; page: number; quote: string }

export const citations: Citation[] = [
  {
    id: 1,
    source: 'textbook-ch4-regularization.pdf',
    page: 12,
    quote:
      'Dropout randomly sets a fraction of hidden units to zero at each update, which prevents co-adaptation of feature detectors.',
  },
  {
    id: 2,
    source: 'textbook-ch4-regularization.pdf',
    page: 13,
    quote: 'At test time, all units are retained and their outgoing weights are scaled by the keep probability.',
  },
  {
    id: 3,
    source: 'lecture-03-generalization.pdf',
    page: 27,
    quote: 'Dropout can be seen as training an ensemble of exponentially many thinned networks that share weights.',
  },
]

export type AgentItem = {
  id: string
  name: string
  description: string
  kind: 'entity' | 'concept' | 'source' | 'query' | 'overview' | 'other'
  tag: string
  installed: boolean
}

export const agents: AgentItem[] = [
  {
    id: 'a1',
    name: 'Study Coach',
    description: 'Builds a revision plan from your sources and quizzes you on weak topics.',
    kind: 'concept',
    tag: 'Study',
    installed: true,
  },
  {
    id: 'a2',
    name: 'Citation Checker',
    description: 'Verifies every claim in an answer against the exact source passage.',
    kind: 'query',
    tag: 'Research',
    installed: true,
  },
  {
    id: 'a3',
    name: 'Wiki Librarian',
    description: 'Finds orphan pages, broken links and duplicate concepts in your wiki.',
    kind: 'entity',
    tag: 'Wiki',
    installed: false,
  },
  {
    id: 'a4',
    name: 'Lecture Summarizer',
    description: 'Turns slides and PDFs into short notes with linked concepts.',
    kind: 'source',
    tag: 'Study',
    installed: false,
  },
  {
    id: 'a5',
    name: 'Flashcard Maker',
    description: 'Generates spaced-repetition cards from any wiki page.',
    kind: 'overview',
    tag: 'Study',
    installed: false,
  },
  {
    id: 'a6',
    name: 'Paper Reviewer',
    description: 'Critiques methods and results of a research paper section by section.',
    kind: 'other',
    tag: 'Research',
    installed: false,
  },
]

export const chatFolders = [
  {
    name: 'Machine Learning',
    color: 'var(--type-concept)',
    chats: ['Dropout giúp giảm overfitting thế nào?', 'So sánh L1 và L2'],
  },
  {
    name: 'Exam prep',
    color: 'var(--type-source)',
    chats: ['Learning rate nên chọn ra sao?', 'Cross-validation k-fold là gì?'],
  },
]

export const prompts = [
  {
    id: 'p1',
    title: 'Explain like I am new',
    description: 'Rewrites a concept for a first-year student.',
    tags: ['Study'],
    uses: 42,
  },
  {
    id: 'p2',
    title: 'Compare two concepts',
    description: 'Table of differences with citations.',
    tags: ['Study', 'Wiki'],
    uses: 31,
  },
  {
    id: 'p3',
    title: 'Exam question generator',
    description: 'Creates {{count}} questions on {{topic}}.',
    tags: ['Exam'],
    uses: 18,
  },
  {
    id: 'p4',
    title: 'Summarize a source',
    description: 'Five bullet summary of one document.',
    tags: ['Research'],
    uses: 12,
  },
]

type Kind = AgentItem['kind']

export const models: Array<{
  id: string
  name: string
  provider: string
  context: string
  kind: Kind
  enabled: boolean
  def: boolean
}> = [
  {
    id: 'm1',
    name: 'Claude Sonnet 5.5',
    provider: 'Anthropic',
    context: '1M',
    kind: 'concept',
    enabled: true,
    def: true,
  },
  {
    id: 'm2',
    name: 'Claude Haiku 5.5',
    provider: 'Anthropic',
    context: '1M',
    kind: 'query',
    enabled: true,
    def: false,
  },
  { id: 'm3', name: 'GPT-6.1', provider: 'OpenAI', context: '1M', kind: 'entity', enabled: false, def: false },
  { id: 'm4', name: 'Gemini 4', provider: 'Google', context: '2M', kind: 'source', enabled: false, def: false },
]

export const plugins: Array<{ id: string; name: string; description: string; kind: Kind; installed: boolean }> = [
  {
    id: 'pl1',
    name: 'Web search',
    description: 'Let answers pull in fresh pages from the web.',
    kind: 'entity',
    installed: true,
  },
  {
    id: 'pl2',
    name: 'PDF OCR',
    description: 'Read scanned PDFs and images before indexing.',
    kind: 'source',
    installed: true,
  },
  {
    id: 'pl3',
    name: 'YouTube transcript',
    description: 'Import a video as a source from its transcript.',
    kind: 'query',
    installed: false,
  },
  {
    id: 'pl4',
    name: 'Code runner',
    description: 'Run Python snippets found in your sources.',
    kind: 'concept',
    installed: false,
  },
  {
    id: 'pl5',
    name: 'Zotero sync',
    description: 'Sync papers from a Zotero library.',
    kind: 'overview',
    installed: false,
  },
  {
    id: 'pl6',
    name: 'MCP connector',
    description: 'Connect any MCP server as a tool.',
    kind: 'other',
    installed: false,
  },
]

export const mcps: Array<{ id: string; name: string; description: string; kind: Kind }> = [
  {
    id: 'c1',
    name: 'Amplitude',
    description: 'Search, access, and get insights on your Amplitude data',
    kind: 'entity',
  },
  { id: 'c2', name: 'Cloudflare', description: 'Build applications with compute, storage, and AI', kind: 'source' },
  {
    id: 'c3',
    name: 'Hugging Face',
    description: 'Access the Hugging Face Hub and thousands of Gradio apps',
    kind: 'overview',
  },
  { id: 'c4', name: 'Linear', description: 'Manage issues, projects and team workflows in Linear', kind: 'other' },
  {
    id: 'c5',
    name: 'Mermaid Chart',
    description: 'Validates and renders Mermaid diagrams as PNG images',
    kind: 'query',
  },
  {
    id: 'c6',
    name: 'Notion',
    description: 'Connect your Notion workspace to search, update, and power workflows',
    kind: 'other',
  },
  { id: 'c7', name: 'Sentry', description: 'Search, query, and debug errors intelligently', kind: 'concept' },
  { id: 'c8', name: 'Stripe', description: 'Payment processing and financial infrastructure tools', kind: 'concept' },
  { id: 'c9', name: 'Atlassian', description: 'Access Jira and Confluence', kind: 'entity' },
]

export const skills: Array<{ id: string; name: string; description: string }> = [
  { id: 's1', name: 'Code Simplification', description: 'Simplifies code for clarity without changing behavior.' },
  { id: 's2', name: 'Brainstorming', description: 'Use before any creative work: features, components, behavior.' },
  { id: 's3', name: 'Frontend Design', description: 'Guidance for distinctive, intentional visual design.' },
  { id: 's4', name: 'Idea Refine', description: 'Refines raw ideas into sharp, actionable concepts.' },
  { id: 's5', name: 'Technical Writing', description: 'READMEs, guides, specs and design documents.' },
  { id: 's6', name: 'Grill With Docs', description: 'A relentless interview to sharpen a plan or design.' },
]

export const installedPlugins = [
  { name: 'Toolbox', on: true },
  { name: 'GPT Image', on: false },
  { name: 'Simple Calculator', on: false },
  { name: 'Render Chart', on: false },
  { name: 'Deep Research', on: false },
]

export const dailySeries = (base: number, wobble: number) =>
  Array.from({ length: 30 }, (_, i) => ({
    label: `${i + 1}/12`,
    value: Math.round(base + Math.sin(i * 1.7) * wobble + ((i * 37) % 17)),
  }))

export const topModels = [
  { name: 'Claude Sonnet 5.5', provider: 'Anthropic', messages: 479 },
  { name: 'GPT-6.1', provider: 'OpenAI', messages: 221 },
  { name: 'Claude Haiku 5.5', provider: 'Anthropic', messages: 116 },
  { name: 'Gemini 4', provider: 'Google', messages: 105 },
]
