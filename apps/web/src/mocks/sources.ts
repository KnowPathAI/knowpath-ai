export type SourceState = 'PENDING' | 'PARSING' | 'INDEXED' | 'FAILED'
export type Entry = {
  id: string
  name: string
  folder: string
  tag: string
  type: string
  date: string
  text: string
  pages?: number
  status: SourceState
  file?: File
  uploaded?: boolean
  failOnce?: boolean
}
export const root = 'My library'
export const folders = [
  root + '/Course materials',
  root + '/Reading list',
  root + '/Research',
  root + '/Course materials/Chapter 1',
]
export const tags = ['Algorithms', 'Databases', 'Study skills']
export const samples: Entry[] = [
  {
    id: '6',
    name: 'Study plan.md',
    folder: root,
    tag: tags[2],
    type: 'MD',
    date: 'Dec 17, 2026',
    status: 'INDEXED',
    text: 'Week one: compare search algorithms. Week two: review database indexes and query plans.',
  },
  {
    id: '1',
    name: 'Binary search.pdf',
    folder: folders[0],
    tag: tags[0],
    type: 'PDF',
    date: 'Dec 16, 2026',
    pages: 12,
    status: 'INDEXED',
    text: 'Binary search on sorted data\n\nCompare the target with the middle element. If the target is smaller, keep the left half. Otherwise, keep the right half. Repeat until the target is found or the interval is empty.',
  },
  {
    id: '2',
    name: 'Indexing in PostgreSQL',
    folder: folders[2],
    tag: tags[1],
    type: 'Web',
    date: 'Dec 15, 2026',
    status: 'INDEXED',
    text: 'A B-tree supports equality and range queries. An index can reduce the number of pages read for a selective filter, at the cost of extra work during writes.',
  },
  {
    id: '3',
    name: 'Query planning.mp4',
    folder: root,
    tag: tags[1],
    type: 'MP4',
    date: 'Dec 14, 2026',
    status: 'FAILED',
    text: 'Lecture transcript · Read EXPLAIN from the innermost scan to the final result. Compare estimated and actual row counts.',
  },
  {
    id: '4',
    name: 'Retrieval practice.md',
    folder: folders[1],
    tag: tags[2],
    type: 'MD',
    date: 'Dec 12, 2026',
    pages: 3,
    status: 'INDEXED',
    text: 'Close your notes, explain the main idea from memory, then check your explanation against the reading. Revisit the ideas you missed tomorrow.',
  },
  {
    id: '5',
    name: 'Graph traversal.mp3',
    folder: folders[3],
    tag: tags[0],
    type: 'MP3',
    date: 'Dec 10, 2026',
    status: 'INDEXED',
    text: 'Lecture transcript · Breadth-first search visits the nearest neighbors first. Depth-first search follows a path until it reaches a dead end.',
  },
]
export const wikiPages: Entry[] = [
  {
    id: 'wiki1',
    name: 'Search algorithms',
    type: 'Wiki',
    folder: 'Wiki',
    tag: tags[0],
    date: 'Dec 16, 2026',
    status: 'INDEXED',
    text: 'Linear search checks each item. Binary search requires sorted data and halves the search interval at each step.',
  },
  {
    id: 'wiki2',
    name: 'Database indexes',
    type: 'Wiki',
    folder: 'Wiki',
    tag: tags[1],
    date: 'Dec 15, 2026',
    status: 'INDEXED',
    text: 'An index maps keys to rows. PostgreSQL supports B-tree, hash, GiST and other index types.',
  },
]
