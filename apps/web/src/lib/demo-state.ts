import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

export type DemoState = 'ready' | 'loading' | 'empty' | 'error'

// Mock screens read `?state=loading|empty|error` so a reviewer can open any state by URL.
export function useDemoState() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('state')
  const state: DemoState = raw === 'loading' || raw === 'empty' || raw === 'error' ? raw : 'ready'
  const clear = useCallback(() => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.delete('state')
        return next
      },
      { replace: true },
    )
  }, [setParams])
  return { state, clear }
}
