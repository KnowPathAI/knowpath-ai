import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTheme } from './use-theme'

describe('useTheme', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('toggles the dark class and persists the choice', () => {
    const { result } = renderHook(() => useTheme())
    act(() => result.current.setTheme('light'))
    act(() => result.current.toggle())
    expect(result.current.theme).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('theme')).toBe('dark')
  })

  it('keeps two consumers in sync', () => {
    const a = renderHook(() => useTheme())
    const b = renderHook(() => useTheme())
    act(() => a.result.current.setTheme('dark'))
    expect(b.result.current.theme).toBe('dark')
  })

  it('continues toggling for all consumers when the storage getter is blocked', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Storage blocked', 'SecurityError')
    })
    const a = renderHook(() => useTheme())
    const b = renderHook(() => useTheme())
    act(() => a.result.current.setTheme('light'))
    act(() => a.result.current.toggle())
    expect(b.result.current.theme).toBe('dark')
    expect(document.documentElement).toHaveClass('dark')
  })

  it('keeps the selected theme when writing storage fails', () => {
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage full', 'QuotaExceededError')
    })
    const { result } = renderHook(() => useTheme())
    act(() => result.current.setTheme('light'))
    act(() => result.current.toggle())
    expect(result.current.theme).toBe('dark')
  })

  it('can initialize when reading storage fails', async () => {
    vi.resetModules()
    vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage blocked', 'SecurityError')
    })
    await expect(import('./use-theme')).resolves.toBeDefined()
    expect(document.documentElement).not.toHaveClass('dark')
  })
})
