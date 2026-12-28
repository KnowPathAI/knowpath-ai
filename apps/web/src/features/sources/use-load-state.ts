import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

// Reproduce a recoverable API error with ?state=error in this mock.
export function useLoadState() {
  const [params, setParams] = useSearchParams()
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 300)
    return () => window.clearTimeout(timer)
  }, [])
  return {
    loading,
    error: params.get('state') === 'error' ? 'Could not load workspace content.' : undefined,
    onRetry: () => setParams({}, { replace: true }),
  }
}
