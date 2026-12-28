import { createContext, useContext } from 'react'
import type { Entry } from '@/mocks/sources'
type Library = {
  items: Entry[]
  folder: string
  folders: string[]
  setFolder: (folder: string) => void
  createFolder: (path: string) => void
  add: (files: File[], folder: string, tag: string, failOnce?: boolean) => void
  preview: (item: Entry) => void
  remove: (item: Entry) => void
  retry: (item: Entry) => void
}
export const LibraryContext = createContext<Library | null>(null)
export function useLibrary() {
  const ctx = useContext(LibraryContext)
  if (!ctx) throw new Error('Source library context missing')
  return ctx
}
export const phases = { PENDING: 'queued', PARSING: 'running', INDEXED: 'completed', FAILED: 'failed' } as const
export function matches(item: Entry, query: string) {
  return [item.name, item.text, item.tag, item.folder, item.type].some((value) =>
    value.toLowerCase().includes(query.trim().toLowerCase()),
  )
}

export const uploadLimits = {
  accept: '.pdf,.md,.txt,.mp3,.mp4,.jpg,.jpeg,.png',
  maxBytes: 50 * 1024 * 1024,
  maxFiles: 10,
}

export function childrenOf(folders: string[], path: string) {
  return folders.filter((folder) => folder.slice(0, folder.lastIndexOf('/')) === path)
}
