import { useCallback, useEffect, useRef, useState } from 'react'
import type { ProcessStatus } from '@/components/shared/process-status-badge'

export type MockJobStatus = 'idle' | 'running' | 'completed' | 'failed'

// Mock only: a background job that advances 0 to 100. Pass `failAt` (percent) to make it fail on the way.
export function useMockJob(durationMs: number, failAt?: number) {
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState<MockJobStatus>('idle')
  const value = useRef(0)

  useEffect(() => {
    if (status !== 'running') return
    const step = 100 / (durationMs / 100)
    const timer = setInterval(() => {
      value.current = Math.min(100, value.current + step)
      setProgress(value.current)
      if (failAt !== undefined && value.current >= failAt) setStatus('failed')
      else if (value.current >= 100) setStatus('completed')
    }, 100)
    return () => clearInterval(timer)
  }, [status, durationMs, failAt])

  const start = useCallback(() => {
    value.current = 0
    setProgress(0)
    setStatus('running')
  }, [])
  const reset = useCallback(() => {
    value.current = 0
    setProgress(0)
    setStatus('idle')
  }, [])

  return { progress, status, start, reset }
}

// Splits one job into equal steps and derives each step's status from the overall progress.
export function jobSteps(labels: string[], progress: number, status: MockJobStatus) {
  const size = 100 / labels.length
  return labels.map((label, index) => {
    const from = index * size
    let stepStatus: ProcessStatus = 'queued'
    if (status === 'completed' || progress >= from + size) stepStatus = 'completed'
    else if (progress >= from && status !== 'idle') stepStatus = status === 'failed' ? 'failed' : 'running'
    return { id: String(index), label, status: stepStatus }
  })
}
