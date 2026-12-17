import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

export type MockState = 'loading' | 'ready' | 'empty' | 'error'

// Mock only: shows a short loading state, then "ready". `?state=loading|empty|error` forces a state for review.
export function useMockState(delay = 700) {
  const [params, setParams] = useSearchParams()
  const [loaded, setLoaded] = useState(false)
  const forced = params.get('state')

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), delay)
    return () => clearTimeout(timer)
  }, [delay])

  const retry = useCallback(() => {
    setLoaded(false)
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.delete('state')
        return next
      },
      { replace: true },
    )
    setTimeout(() => setLoaded(true), delay)
  }, [delay, setParams])

  let state: MockState = 'ready'
  if (forced === 'loading' || !loaded) state = 'loading'
  else if (forced === 'empty' || forced === 'error') state = forced
  return { state, retry }
}
