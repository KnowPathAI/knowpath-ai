import type { ProcessStatus } from '@/components/shared/process-status-badge'

// Mock data for SCRUM-308: cited chat, MCP tokens and the admin portal.

export type Logo = { initials: string; color: string; src?: string }

// ---------------------------------------------------------------- chat
export type DocChunk = { id: string; page: number; text: string }
export type QaDocument = { id: string; name: string; chunks: DocChunk[] }

export const workspaceDocumentCount = 14

export const qaDocuments: QaDocument[] = [
  {
    id: 'd1',
    name: 'textbook-ch4-regularization.pdf',
    chunks: [
      {
        id: 'd1-c1',
        page: 11,
        text: 'Regularization adds a penalty or a constraint so that a flexible model cannot memorize the training set. Weight decay, early stopping and dropout are the three techniques used most often. Each one trades a little accuracy on the training data for a smaller gap between training error and validation error, which is what we actually care about when the model meets new data.',
      },
      {
        id: 'd1-c2',
        page: 12,
        text: 'Dropout randomly sets a fraction of hidden units to zero at each update, which prevents co-adaptation of feature detectors. Because any unit may disappear on the next step, a unit cannot rely on one particular partner being present and is pushed to learn features that are useful on their own. The mask is drawn again for every mini-batch, so each update trains a slightly different, thinner network.',
      },
      {
        id: 'd1-c3',
        page: 13,
        text: 'At test time, all units are retained and their outgoing weights are scaled by the keep probability. This keeps the expected input of every unit the same as during training, so no mask has to be sampled at inference. Many libraries instead scale the activations up during training (inverted dropout), which leaves the test-time network untouched and is the version most people use in practice.',
      },
      {
        id: 'd1-c4',
        page: 14,
        text: 'A typical keep probability is 0.5 for hidden layers and 0.8 to 0.9 for the input layer. Very small networks rarely benefit from dropout because they have little capacity to memorize in the first place. Dropout also slows convergence, so expect to train for more epochs than without it, and tune the rate together with the learning rate and weight decay.',
      },
    ],
  },
  {
    id: 'd2',
    name: 'lecture-03-generalization.pdf',
    chunks: [
      {
        id: 'd2-c1',
        page: 26,
        text: 'The gap between training error and validation error is the visible symptom of overfitting. A model that keeps improving on the training set while the validation curve flattens or turns upward has started to memorize noise. Plot both curves for every run; the epoch where they separate is a good place to stop, or to start adding regularization.',
      },
      {
        id: 'd2-c2',
        page: 27,
        text: 'Dropout can be seen as training an ensemble of exponentially many thinned networks that share weights. With n hidden units there are 2^n possible masks, and every update trains one of them for a single step. At test time, using the full network with scaled weights approximates averaging the predictions of all those thinned networks, which is why dropout often behaves like a cheap ensemble.',
      },
      {
        id: 'd2-c3',
        page: 28,
        text: 'L1 regularization drives many weights exactly to zero and so performs feature selection; L2 shrinks all weights smoothly. The L1 penalty has a constant gradient away from zero, so small weights are pushed all the way to zero, while the L2 gradient shrinks with the weight and only makes it small. Elastic net mixes both penalties when features are correlated.',
      },
    ],
  },
  {
    id: 'd3',
    name: 'notes-overfitting.md',
    chunks: [
      {
        id: 'd3-c1',
        page: 1,
        text: 'Checklist when a model overfits: get more data, simplify the model, add regularization, stop earlier, augment the data. Try them in that order of cost: more data and augmentation change nothing about the model, while simplifying or regularizing it needs another round of tuning. Change one thing at a time and keep the validation set untouched, so the comparison stays honest.',
      },
      {
        id: 'd3-c2',
        page: 2,
        text: 'L2 is the default choice. Use L1 when you expect only a few features to matter and want a sparse model. If the features are highly correlated, L1 tends to pick one of them at random and ignore the rest, so check the stability of the selected features across several random splits before you trust the result.',
      },
    ],
  },
]

// A step the agent took. Searches list how many passages were found and in which documents; thinking has its reasoning.
export type QaStep = { tool: string; detail: string; passages?: number; docIds?: string[]; reasoning?: string }
export type QaBlock = { text: string; cites: number[] }
export type QaCitation = { n: number; docId: string; chunkId: string }
export type QaAnswer = { steps: QaStep[]; blocks: QaBlock[]; citations: QaCitation[] }

export type QaTurn =
  | { id: string; role: 'user'; text: string }
  | { id: string; role: 'assistant'; status: 'done'; answer: QaAnswer; live?: boolean }
  | { id: string; role: 'assistant'; status: 'error'; question: string }

export const dropoutAnswer: QaAnswer = {
  steps: [
    { tool: 'Search knowledge base', detail: 'dropout overfitting', passages: 4, docIds: ['d1', 'd2'] },
    { tool: 'Search knowledge base', detail: 'dropout ensemble inference', passages: 3, docIds: ['d1', 'd2'] },
  ],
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
  citations: [
    { n: 1, docId: 'd1', chunkId: 'd1-c2' },
    { n: 2, docId: 'd1', chunkId: 'd1-c3' },
    { n: 3, docId: 'd2', chunkId: 'd2-c2' },
  ],
}

export const comparisonAnswer: QaAnswer = {
  steps: [{ tool: 'Search knowledge base', detail: 'L1 L2 regularization', passages: 3, docIds: ['d2', 'd3'] }],
  blocks: [
    {
      text: 'L1 đẩy nhiều trọng số về đúng bằng 0 nên chọn đặc trưng một cách tự nhiên, còn L2 co đều mọi trọng số một cách mượt.',
      cites: [1],
    },
    {
      text: 'Ghi chú của bạn khuyên dùng L2 làm mặc định, và chỉ dùng L1 khi bạn nghĩ chỉ vài đặc trưng thật sự quan trọng.',
      cites: [2],
    },
  ],
  citations: [
    { n: 1, docId: 'd2', chunkId: 'd2-c3' },
    { n: 2, docId: 'd3', chunkId: 'd3-c2' },
  ],
}

export const generalAnswer: QaAnswer = {
  steps: [],
  blocks: [
    {
      text: 'Knowledge base đang tắt nên câu trả lời này không dựa vào tài liệu của bạn và không có citation. Hãy bật Knowledge base để hỏi trên tài liệu.',
      cites: [],
    },
  ],
  citations: [],
}

export type ChatModel = { id: string; name: string; provider: string; logo: Logo }
export const chatModels: ChatModel[] = [
  {
    id: 'claude-sonnet-5-5',
    name: 'Claude Sonnet 5.5',
    provider: 'Anthropic',
    logo: { initials: 'A', color: 'var(--type-source)', src: '/logos/claude.svg' },
  },
  {
    id: 'gpt-6-1-sol',
    name: 'GPT-6.1 Sol',
    provider: 'OpenAI',
    logo: { initials: 'O', color: 'var(--type-query)', src: '/logos/openai.svg' },
  },
  {
    id: 'gemini-4-argon',
    name: 'Gemini 4 Argon',
    provider: 'Google',
    logo: { initials: 'G', color: 'var(--type-entity)', src: '/logos/gemini.svg' },
  },
]

export const composerAgents = ['Study coach', 'Exam writer', 'Source summarizer']
export const composerPrompts = ['Explain like I am new: ', 'Compare two concepts: ', 'Summarize this source: ']

export const seedTurns: QaTurn[] = [
  { id: 't1', role: 'user', text: 'Dropout giúp giảm overfitting bằng cách nào?' },
  { id: 't2', role: 'assistant', status: 'done', answer: dropoutAnswer },
]

export type QaChat = { id: string; title: string }
export type QaChatFolder = { name: string; color: string; chats: QaChat[] }

export const qaChatFolders: QaChatFolder[] = [
  {
    name: 'Machine Learning',
    color: 'var(--type-concept)',
    chats: [
      { id: 'c1', title: 'Dropout giúp giảm overfitting thế nào?' },
      { id: 'c2', title: 'So sánh L1 và L2' },
    ],
  },
  {
    name: 'Exam prep',
    color: 'var(--type-source)',
    chats: [
      { id: 'c3', title: 'Learning rate nên chọn ra sao?' },
      { id: 'c4', title: 'Cross-validation k-fold là gì?' },
    ],
  },
]

export const suggestedQuestions = [
  'So sánh L1 và L2 regularization',
  'Khi nào nên dùng early stopping?',
  'Tóm tắt các cách giảm overfitting',
]

export const wikiFolders = ['Machine Learning', 'Exam prep', 'Inbox']

// ----------------------------------------------------------------- MCP
export type McpScope = 'read' | 'read-write'
export type McpToken = { id: string; name: string; scope: McpScope; preview: string; lastUsed: string; expires: string }

export const MCP_ENDPOINT = 'https://app.knowpath.example/mcp/ws-ml-course'

export const mcpTools: Array<{ name: string; description: string; write: boolean }> = [
  { name: 'search_wiki', description: 'Search wiki pages and sources', write: false },
  { name: 'read_page', description: 'Read one wiki page', write: false },
  { name: 'ask', description: 'Ask a cited question', write: false },
  { name: 'add_source', description: 'Add a document or link as a source', write: true },
  { name: 'write_page', description: 'Create or edit a wiki page (saved as a revision)', write: true },
  { name: 'create_quiz', description: 'Create a quiz from wiki pages', write: true },
]

export type McpConnector = {
  id: string
  name: string
  subtitle: string
  description: string
  logo: Logo
  config: string
  tokens: McpToken[]
}

const configFor = (key: string) => `{
  "mcpServers": {
    "${key}": {
      "url": "${MCP_ENDPOINT}",
      "headers": { "Authorization": "Bearer <your token>" }
    }
  }
}`

export const mcpConnectors: McpConnector[] = [
  {
    id: 'claude-desktop',
    name: 'Claude Desktop',
    subtitle: 'AI assistant · By Anthropic',
    description:
      'Connect Claude Desktop to read your wiki, ask cited questions and, with a read and write token, add sources and edit pages from a chat.',
    logo: { initials: 'C', color: 'var(--type-source)', src: '/logos/claude.svg' },
    config: configFor('knowpath'),
    tokens: [
      {
        id: 'tk1',
        name: 'Laptop',
        scope: 'read-write',
        preview: 'kpa_mcp_live_••••8f2c',
        lastUsed: '2 hours ago',
        expires: 'Expires in 62 days',
      },
    ],
  },
  {
    id: 'cursor',
    name: 'Cursor',
    subtitle: 'Code editor · By Anysphere',
    description: 'Give Cursor read access to your course notes so it can answer questions about them while you code.',
    logo: { initials: 'Cu', color: 'var(--type-other)', src: '/logos/cursor.svg' },
    config: configFor('knowpath'),
    tokens: [
      {
        id: 'tk2',
        name: 'Desktop',
        scope: 'read',
        preview: 'kpa_mcp_live_••••31ab',
        lastUsed: 'Yesterday',
        expires: 'Expires in 12 days',
      },
      {
        id: 'tk3',
        name: 'Study group bot',
        scope: 'read',
        preview: 'kpa_mcp_live_••••c9d0',
        lastUsed: 'Never used',
        expires: 'Never expires',
      },
    ],
  },
  {
    id: 'claude-code',
    name: 'Claude Code',
    subtitle: 'Terminal agent · By Anthropic',
    description:
      'Let Claude Code search your wiki from the terminal. Add the server with one command and paste a token.',
    logo: { initials: 'CC', color: 'var(--type-source)', src: '/logos/claude.svg' },
    config:
      'claude mcp add --transport http knowpath ' + MCP_ENDPOINT + ' --header "Authorization: Bearer <your token>"',
    tokens: [],
  },
  {
    id: 'vscode',
    name: 'VS Code',
    subtitle: 'Code editor · By Microsoft',
    description: 'Use your wiki as a tool inside Copilot chat in VS Code.',
    logo: { initials: 'VS', color: 'var(--type-entity)' },
    config: configFor('knowpath'),
    tokens: [],
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    subtitle: 'AI assistant · By OpenAI',
    description: 'Add KnowPath as a connector in ChatGPT to ask questions about your documents.',
    logo: { initials: 'G', color: 'var(--type-query)', src: '/logos/openai.svg' },
    config: configFor('knowpath'),
    tokens: [],
  },
  {
    id: 'custom',
    name: 'Custom client',
    subtitle: 'Any MCP client',
    description: 'Use this for a script or a tool that is not listed. It only needs the endpoint and a bearer token.',
    logo: { initials: '+', color: 'var(--type-concept)', src: '/logos/mcp.svg' },
    config: configFor('knowpath'),
    tokens: [],
  },
]

export const expiryOptions = [
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: 'never', label: 'Never' },
]

// --------------------------------------------------------------- admin
export type Provider = {
  id: string
  name: string
  kind: 'Local' | 'Hosted' | 'Mock'
  baseUrl: string
  model: string
  keyHint: string
  enabled: boolean
  logo: Logo
}

// The array order is the fallback order: the first enabled provider answers, the next one takes over on failure.
export const providers: Provider[] = [
  {
    id: 'anthropic',
    name: 'Anthropic',
    kind: 'Hosted',
    baseUrl: 'https://api.anthropic.com',
    model: 'claude-sonnet-5-5',
    keyHint: 'sk-ant-••••••••9c2e',
    enabled: true,
    logo: { initials: 'A', color: 'var(--type-source)', src: '/logos/claude.svg' },
  },
  {
    id: 'openai',
    name: 'OpenAI',
    kind: 'Hosted',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-6-1-sol',
    keyHint: 'sk-••••••••41ab',
    enabled: true,
    logo: { initials: 'O', color: 'var(--type-query)', src: '/logos/openai.svg' },
  },
  {
    id: 'google',
    name: 'Google',
    kind: 'Hosted',
    baseUrl: 'https://generativelanguage.googleapis.com',
    model: 'gemini-4-argon',
    keyHint: 'AIza••••••••7Qk2',
    enabled: true,
    logo: { initials: 'G', color: 'var(--type-entity)', src: '/logos/google.svg' },
  },
  {
    id: 'bedrock',
    name: 'Amazon Bedrock',
    kind: 'Hosted',
    baseUrl: 'https://bedrock-runtime.ap-southeast-1.amazonaws.com',
    model: 'claude-sonnet-5-5',
    keyHint: 'AKIA••••••••Q7TA',
    enabled: false,
    logo: { initials: 'B', color: 'var(--type-overview)', src: '/logos/bedrock.svg' },
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    kind: 'Hosted',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'meta-llama/llama-3.3-70b:free',
    keyHint: 'sk-or-••••••••5e1d',
    enabled: false,
    logo: { initials: 'R', color: 'var(--type-concept)', src: '/logos/openrouter.svg' },
  },
  {
    id: 'ollama',
    name: 'Ollama',
    kind: 'Local',
    baseUrl: 'http://ollama:11434',
    model: 'qwen3:8b',
    keyHint: 'No key needed',
    enabled: true,
    logo: { initials: 'Ol', color: 'var(--type-other)', src: '/logos/ollama.svg' },
  },
  {
    id: 'mock',
    name: 'Mock',
    kind: 'Mock',
    baseUrl: 'offline',
    model: 'fixed-answers',
    keyHint: 'No key needed',
    enabled: false,
    logo: { initials: 'M', color: 'var(--type-other)' },
  },
]

export type ModelFeature = 'plugins' | 'vision' | 'caching' | 'system' | 'streaming' | 'thinking' | 'background'
export type ModelEntry = {
  id: string
  name: string
  providerId: string
  context: string
  description: string
  releaseDate: string
  cutoff: string
  price: { input: number; output: number; cacheWrite: number; cacheRead: number }
  features: ModelFeature[]
  tools: string[]
  enabled: boolean
  isNew?: boolean
}

const ALL: ModelFeature[] = ['plugins', 'vision', 'caching', 'system', 'streaming', 'thinking', 'background']
const model = (m: Partial<ModelEntry> & Pick<ModelEntry, 'id' | 'name' | 'providerId'>): ModelEntry => ({
  context: '1M',
  description: 'General purpose model for coding, writing and cited question answering.',
  releaseDate: '2026-09-29',
  cutoff: '2026-04-30',
  price: { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.1 },
  features: ALL,
  tools: ['Web Browser', 'Code Sandbox'],
  enabled: false,
  ...m,
})

export const providerModels: ModelEntry[] = [
  model({
    id: 'gpt-6-1-sol',
    name: 'GPT-6.1 Sol',
    providerId: 'openai',
    enabled: true,
    description:
      'GPT-6.1 Sol delivers near-Astra performance for complex coding and professional work at a lower cost.',
  }),
  model({
    id: 'gpt-6-3-astra',
    name: 'GPT-6.3 Astra',
    providerId: 'openai',
    price: { input: 5, output: 25, cacheWrite: 6, cacheRead: 0.5 },
  }),
  model({
    id: 'gpt-6-2-astra',
    name: 'GPT-6.2 Astra',
    providerId: 'openai',
    price: { input: 5, output: 25, cacheWrite: 6, cacheRead: 0.5 },
  }),
  model({ id: 'gpt-6-2-sol', name: 'GPT-6.2 Sol', providerId: 'openai' }),
  model({
    id: 'claude-sonnet-5-5',
    name: 'Claude Sonnet 5.5',
    providerId: 'anthropic',
    enabled: true,
    description: 'Balanced model with strong reasoning and careful, well cited answers.',
    price: { input: 3, output: 15, cacheWrite: 3.75, cacheRead: 0.3 },
    tools: ['Web Browser'],
  }),
  model({
    id: 'claude-haiku-5-5',
    name: 'Claude Haiku 5.5',
    providerId: 'anthropic',
    description: 'Fast and cheap, good for steps that run many times such as retrieval and lint.',
    price: { input: 1, output: 5, cacheWrite: 1.25, cacheRead: 0.1 },
    tools: [],
  }),
  model({
    id: 'claude-opus-5-5',
    name: 'Claude Opus 5.5',
    providerId: 'anthropic',
    description: 'Most capable model, for long documents and hard questions.',
    price: { input: 15, output: 75, cacheWrite: 18.75, cacheRead: 1.5 },
    tools: [],
  }),
  model({
    id: 'gemini-4-argon',
    name: 'Gemini 4 Argon',
    providerId: 'google',
    enabled: true,
    features: ['vision', 'system', 'streaming', 'thinking', 'caching'],
  }),
  model({
    id: 'gemini-helium',
    name: 'Gemini Helium',
    providerId: 'google',
    isNew: true,
    features: ['vision', 'system', 'streaming'],
  }),
  model({
    id: 'gemini-nano-banana-3',
    name: 'Gemini Nano Banana 3',
    providerId: 'google',
    context: '131K',
    features: ['vision', 'streaming'],
    tools: [],
  }),
  model({
    id: 'bedrock-claude-sonnet',
    name: 'Claude Sonnet 5.5 (Bedrock)',
    providerId: 'bedrock',
    context: '200K',
    price: { input: 3, output: 15, cacheWrite: 3.75, cacheRead: 0.3 },
    tools: [],
  }),
  model({
    id: 'llama-3-3-70b-free',
    name: 'Llama 3.3 70B (free)',
    providerId: 'openrouter',
    context: '128K',
    price: { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 },
    features: ['system', 'streaming'],
    tools: [],
  }),
  model({
    id: 'qwen3-8b',
    name: 'Qwen3 8B',
    providerId: 'ollama',
    enabled: true,
    context: '128K',
    description: 'Runs on your own machine through Ollama. Free, private and good enough for development.',
    price: { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 },
    features: ['system', 'streaming', 'thinking'],
    tools: [],
  }),
  model({
    id: 'nomic-embed-text',
    name: 'Nomic Embed Text',
    providerId: 'ollama',
    context: '8K',
    description: 'Embedding model used to index documents for search.',
    price: { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 },
    features: [],
    tools: [],
  }),
  model({
    id: 'fixed-answers',
    name: 'Fixed answers',
    providerId: 'mock',
    context: '1K',
    description: 'Returns the same canned answer. Used by tests that must run offline.',
    price: { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 },
    features: ['streaming'],
    tools: [],
  }),
]

export const defaultModelId = 'gpt-6-1-sol'

export type QuotaRow = { id: string; name: string; detail: string; used: number; limit: number | null }

export const workspaceQuotas: QuotaRow[] = [
  { id: 'w1', name: 'ML course 2026', detail: '24 members', used: 1_820_000, limit: 2_000_000 },
  { id: 'w2', name: 'Thesis reading group', detail: '6 members', used: 420_000, limit: 1_000_000 },
  { id: 'w3', name: 'Personal: minh', detail: '1 member', used: 1_050_000, limit: 1_000_000 },
]

export const userQuotas: QuotaRow[] = [
  { id: 'u1', name: 'Lê Thu Hà', detail: 'ha.le@student.example', used: 310_000, limit: 500_000 },
  { id: 'u2', name: 'Phạm Quốc Bảo', detail: 'bao.pham@student.example', used: 96_000, limit: 500_000 },
  { id: 'u3', name: 'Võ Mai Anh', detail: 'anh.vo@student.example', used: 0, limit: null },
]

export type AdminUser = {
  id: string
  name: string
  email: string
  role: 'Learner' | 'Admin'
  status: 'active' | 'suspended'
  lastActive: string
}

export const adminUsers: AdminUser[] = [
  {
    id: 'a1',
    name: 'Từ Phúc Nguyên',
    email: 'nguyen@team.example',
    role: 'Admin',
    status: 'active',
    lastActive: 'Today',
  },
  {
    id: 'a2',
    name: 'Lê Thu Hà',
    email: 'ha.le@student.example',
    role: 'Learner',
    status: 'active',
    lastActive: 'Today',
  },
  {
    id: 'a3',
    name: 'Phạm Quốc Bảo',
    email: 'bao.pham@student.example',
    role: 'Learner',
    status: 'active',
    lastActive: 'Yesterday',
  },
  {
    id: 'a4',
    name: 'Võ Mai Anh',
    email: 'anh.vo@student.example',
    role: 'Learner',
    status: 'suspended',
    lastActive: '12 days ago',
  },
  {
    id: 'a5',
    name: 'Đặng Gia Huy',
    email: 'huy.dang@student.example',
    role: 'Learner',
    status: 'active',
    lastActive: '3 days ago',
  },
  {
    id: 'a6',
    name: 'Ngô Bích Ngọc',
    email: 'ngoc.ngo@student.example',
    role: 'Learner',
    status: 'active',
    lastActive: 'Today',
  },
  {
    id: 'a7',
    name: 'Trần Minh Khang',
    email: 'khang.tran@student.example',
    role: 'Learner',
    status: 'active',
    lastActive: '5 days ago',
  },
  {
    id: 'a8',
    name: 'Hồ Thanh Tâm',
    email: 'tam.ho@student.example',
    role: 'Learner',
    status: 'suspended',
    lastActive: '30 days ago',
  },
  {
    id: 'a9',
    name: 'Bùi Anh Tuấn',
    email: 'tuan.bui@student.example',
    role: 'Learner',
    status: 'active',
    lastActive: 'Today',
  },
  {
    id: 'a10',
    name: 'Đinh Hải Yến',
    email: 'yen.dinh@student.example',
    role: 'Learner',
    status: 'active',
    lastActive: 'Yesterday',
  },
  {
    id: 'a11',
    name: 'Lý Gia Bảo',
    email: 'bao.ly@student.example',
    role: 'Learner',
    status: 'active',
    lastActive: '2 days ago',
  },
  {
    id: 'a12',
    name: 'Mai Khánh Linh',
    email: 'linh.mai@student.example',
    role: 'Admin',
    status: 'active',
    lastActive: 'Today',
  },
]

// ---------------------------------------------------------- monitoring
export type MonitorRange = '24h' | '7d' | '30d'
export const monitorRanges: MonitorRange[] = ['24h', '7d', '30d']

const series = (labels: string[], base: number, wobble: number) =>
  labels.map((label, i) => ({ label, value: Math.round(base + Math.sin(i * 1.3) * wobble + ((i * 29) % 13)) }))

const labelsFor = (range: MonitorRange) =>
  range === '24h'
    ? Array.from({ length: 12 }, (_, i) => `${String(i * 2).padStart(2, '0')}:00`)
    : Array.from({ length: range === '7d' ? 7 : 30 }, (_, i) => `${i + 1}/12`)

export function monitoringFor(range: MonitorRange) {
  const factor = range === '24h' ? 1 : range === '7d' ? 6 : 24
  const labels = labelsFor(range)
  return {
    kpis: [
      {
        label: 'Questions',
        value: (312 * factor).toLocaleString(),
        delta: 8,
        series: series(labels, 40, 12).map((p) => p.value),
      },
      { label: 'Latency p95', value: '2.4 s', delta: -5, series: series(labels, 26, 6).map((p) => p.value) },
      {
        label: 'Tokens',
        value: `${(0.84 * factor).toFixed(1)} M`,
        delta: 12,
        series: series(labels, 60, 15).map((p) => p.value),
      },
      {
        label: 'LLM cost',
        value: `$${(3.2 * factor).toFixed(0)}`,
        delta: 4,
        series: series(labels, 30, 8).map((p) => p.value),
      },
    ],
    latency: series(labels, 120, 40),
    tokens: series(labels, 200, 60),
  }
}

export type ServiceHealth = { name: string; status: 'healthy' | 'degraded' | 'down'; detail: string }
export const services: ServiceHealth[] = [
  { name: 'Core API', status: 'healthy', detail: '41 ms median' },
  { name: 'AI service', status: 'healthy', detail: '1.2 s median' },
  { name: 'PostgreSQL', status: 'healthy', detail: '12 connections' },
  { name: 'OpenSearch', status: 'degraded', detail: 'Yellow cluster, 1 replica unassigned' },
  { name: 'RabbitMQ', status: 'healthy', detail: '3 messages waiting' },
  { name: 'Ollama', status: 'down', detail: 'No response for 4 min' },
]

export type BackgroundJob = {
  id: string
  type: string
  target: string
  status: ProcessStatus
  started: string
  duration: string
}
export const backgroundJobs: BackgroundJob[] = [
  {
    id: 'j1',
    type: 'Parse document',
    target: 'lecture-05-optimizers.pdf',
    status: 'running',
    started: '2 min ago',
    duration: '—',
  },
  { id: 'j2', type: 'Embed chunks', target: 'textbook-ch6-cnn.pdf', status: 'queued', started: '—', duration: '—' },
  { id: 'j3', type: 'Wiki lint', target: 'ML course 2026', status: 'completed', started: '1 h ago', duration: '48 s' },
  {
    id: 'j4',
    type: 'Parse document',
    target: 'scan-handwritten.jpg',
    status: 'failed',
    started: '3 h ago',
    duration: '12 s',
  },
  {
    id: 'j5',
    type: 'Generate slides',
    target: 'Regularization overview',
    status: 'completed',
    started: '5 h ago',
    duration: '2 min',
  },
]

export type EvalResult = { name: string; value: number; target: number; unit: string }
export const evalResults: EvalResult[] = [
  { name: 'Top-5 retrieval accuracy', value: 82, target: 80, unit: '%' },
  { name: 'Citation correctness', value: 83, target: 85, unit: '%' },
  { name: 'Wiki inconsistency detection', value: 74, target: 70, unit: '%' },
]

// ---- Activity log (F38) ----

// The mock clock: every "x ago" and date range is measured from here so the screen looks the same on any day.
export const AUDIT_NOW = '2026-12-21T09:00:00+07:00'

export type AuditAction =
  | 'login'
  | 'login_failed'
  | 'create'
  | 'update'
  | 'delete'
  | 'suspend'
  | 'restore'
  | 'quota_change'
  | 'provider_change'
  | 'token_revoke'
export type AuditLog = {
  id: string
  at: string
  actor: string
  role: 'Admin' | 'Learner'
  action: AuditAction
  resource: string
  target: string
  context?: string
  statusCode: number
  durationMs: number
  ip: string
  browser: string
  os: string
  request: string
  requestId: string
  error?: string
  changes?: Record<string, string>
}

const log = (
  n: number,
  hoursAgo: number,
  actor: string,
  role: AuditLog['role'],
  action: AuditAction,
  resource: string,
  target: string,
  extra: Partial<AuditLog> = {},
): AuditLog => ({
  id: `l${n}`,
  at: new Date(new Date(AUDIT_NOW).getTime() - hoursAgo * 3_600_000).toISOString(),
  actor,
  role,
  action,
  resource,
  target,
  statusCode: 200,
  durationMs: 40 + ((n * 37) % 180),
  ip: `10.0.${n % 4}.${20 + n}`,
  browser: n % 3 === 0 ? 'Firefox 133' : n % 3 === 1 ? 'Chrome 131' : 'Edge 131',
  os: n % 3 === 2 ? 'macOS' : 'Windows',
  request: 'POST /api/v1/…',
  requestId: `req-${1000 + n * 7}`,
  ...extra,
})

export const auditLogs: AuditLog[] = [
  log(1, 0.2, 'admin@demo.example', 'Admin', 'provider_change', 'Provider', 'Ollama', {
    context: 'Models',
    request: 'PATCH /api/v1/admin/providers/ollama',
    changes: { Enabled: 'on → off', Reason: 'Connection test failed' },
  }),
  log(2, 0.5, 'learner.a@student.example', 'Learner', 'login', 'Account', 'learner.a@student.example', {
    request: 'POST /api/v1/auth/login',
  }),
  log(3, 0.6, 'learner.x@student.example', 'Learner', 'login_failed', 'Account', 'learner.x@student.example', {
    statusCode: 401,
    request: 'POST /api/v1/auth/login',
    error: 'Wrong password (3rd attempt in 10 minutes)',
  }),
  log(4, 1.4, 'admin@demo.example', 'Admin', 'quota_change', 'Quota', 'Personal: demo', {
    context: 'Workspace',
    request: 'PUT /api/v1/admin/quotas/w3',
    changes: { 'Token limit': '1,000,000 → 2,000,000' },
  }),
  log(5, 2.1, 'learner.b@student.example', 'Learner', 'create', 'MCP token', 'Study group bot', {
    context: 'Client: Cursor',
    request: 'POST /api/v1/mcp/tokens',
    changes: { Scope: 'Read only', Expires: '30 days' },
  }),
  log(6, 3, 'admin@demo.example', 'Admin', 'suspend', 'Account', 'learner.c@student.example', {
    request: 'POST /api/v1/admin/users/a3/suspend',
    changes: { Status: 'active → suspended' },
  }),
  log(7, 4.5, 'learner.a@student.example', 'Learner', 'create', 'Document', 'lecture-04-optimization.pdf', {
    context: 'Workspace: ML course',
    request: 'POST /api/v1/sources',
    changes: { Size: '2.4 MB', Pages: '38' },
  }),
  log(8, 6, 'learner.b@student.example', 'Learner', 'update', 'Wiki page', 'Regularization', {
    context: 'Workspace: ML course',
    request: 'PUT /api/v1/wiki/pages/regularization',
    changes: { Revision: '#12 → #13' },
  }),
  log(9, 9, 'learner.a@student.example', 'Learner', 'delete', 'Document', 'old-notes.md', {
    context: 'Workspace: ML course',
    request: 'DELETE /api/v1/sources/d9',
  }),
  log(10, 14, 'admin@demo.example', 'Admin', 'restore', 'Account', 'learner.c@student.example', {
    request: 'POST /api/v1/admin/users/a3/restore',
    changes: { Status: 'suspended → active' },
  }),
  log(11, 20, 'learner.c@student.example', 'Learner', 'login', 'Account', 'learner.c@student.example', {
    request: 'POST /api/v1/auth/login',
  }),
  log(12, 26, 'learner.b@student.example', 'Learner', 'token_revoke', 'MCP token', 'Old laptop', {
    context: 'Client: Claude Desktop',
    request: 'DELETE /api/v1/mcp/tokens/tk9',
  }),
  log(13, 30, 'admin@demo.example', 'Admin', 'provider_change', 'Provider', 'Anthropic', {
    context: 'Models',
    request: 'PATCH /api/v1/admin/providers/anthropic',
    changes: { 'Fallback order': '2 → 1', 'Default model': 'claude-sonnet-5-5' },
  }),
  log(14, 41, 'learner.x@student.example', 'Learner', 'login_failed', 'Account', 'learner.x@student.example', {
    statusCode: 401,
    request: 'POST /api/v1/auth/login',
    error: 'Wrong password',
  }),
  log(15, 52, 'learner.a@student.example', 'Learner', 'update', 'Account', 'learner.a@student.example', {
    request: 'PATCH /api/v1/account',
    changes: { 'Display name': 'changed' },
  }),
  log(16, 70, 'admin@demo.example', 'Admin', 'quota_change', 'Quota', 'Learner: learner.b', {
    context: 'Learner',
    request: 'PUT /api/v1/admin/quotas/u2',
    changes: { 'Token limit': '500,000 → unlimited' },
  }),
  log(17, 96, 'learner.b@student.example', 'Learner', 'create', 'Workspace', 'Thesis reading group', {
    request: 'POST /api/v1/workspaces',
  }),
  log(18, 120, 'learner.a@student.example', 'Learner', 'login', 'Account', 'learner.a@student.example', {
    request: 'POST /api/v1/auth/login',
  }),
  log(19, 150, 'admin@demo.example', 'Admin', 'delete', 'Account', 'spam.account@mail.example', {
    request: 'DELETE /api/v1/admin/users/a9',
  }),
  log(20, 200, 'learner.c@student.example', 'Learner', 'create', 'Document', 'notes-overfitting.md', {
    context: 'Workspace: ML course',
    request: 'POST /api/v1/sources',
    statusCode: 413,
    error: 'File is larger than the 25 MB limit',
  }),
  log(21, 310, 'admin@demo.example', 'Admin', 'provider_change', 'Provider', 'OpenRouter', {
    context: 'Models',
    request: 'PATCH /api/v1/admin/providers/openrouter',
    changes: { 'API key': 'replaced' },
  }),
  log(22, 420, 'learner.b@student.example', 'Learner', 'login', 'Account', 'learner.b@student.example', {
    request: 'POST /api/v1/auth/login',
  }),
  log(23, 600, 'learner.a@student.example', 'Learner', 'update', 'Wiki page', 'Dropout', {
    context: 'Workspace: ML course',
    request: 'PUT /api/v1/wiki/pages/dropout',
    changes: { Revision: '#4 → #5' },
  }),
  log(24, 700, 'admin@demo.example', 'Admin', 'suspend', 'Account', 'learner.d@student.example', {
    request: 'POST /api/v1/admin/users/a5/suspend',
    changes: { Status: 'active → suspended' },
  }),
]

// ---- Learner own key (BYOK, F37) ----

export const byokProviders = ['Anthropic', 'OpenAI', 'Google', 'OpenRouter']
export const freeQuota = { used: 310_000, limit: 500_000 }
