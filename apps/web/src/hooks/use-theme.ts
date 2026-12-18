import { useCallback, useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

const KEY = 'theme'
const listeners = new Set<() => void>()

const readStored = (): Theme => {
  try {
    return window.localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}
let current = readStored()
const read = () => current
const apply = (t: Theme) => document.documentElement.classList.toggle('dark', t === 'dark')

apply(read())

function write(t: Theme) {
  current = t
  try {
    window.localStorage.setItem(KEY, t)
  } catch {
    // Keep the shared in-memory choice when browser storage is unavailable.
  }
  apply(t)
  listeners.forEach((l) => l())
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

// One shared store, so the rail toggle and the Settings page never disagree.
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read)
  const setTheme = useCallback((t: string) => write(t === 'dark' ? 'dark' : 'light'), [])
  const toggle = useCallback(() => write(read() === 'dark' ? 'light' : 'dark'), [])
  return { theme, setTheme, toggle }
}
