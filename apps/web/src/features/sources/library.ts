import { createContext, useContext } from 'react'
import type { Entry } from '@/mocks/sources'
type Library = {
  items: Entry[]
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
