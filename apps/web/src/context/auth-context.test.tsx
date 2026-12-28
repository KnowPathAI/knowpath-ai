import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { AuthProvider } from './auth-context'
import { useAuth } from './use-auth'
import { tokenStore } from '@/lib/http/token-store'

afterEach(() => {
  cleanup()
  tokenStore.clear()
})

test('auth hook shares login and logout state with the token store', () => {
  const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider })
  expect(result.current.isAuthenticated).toBe(false)
  act(() => result.current.login({ accessToken: 'access', refreshToken: 'refresh' }))
  expect(result.current.isAuthenticated).toBe(true)
  expect(tokenStore.accessToken).toBe('access')
  act(() => result.current.logout())
  expect(result.current.isAuthenticated).toBe(false)
  expect(tokenStore.accessToken).toBeNull()
  expect(tokenStore.refreshToken).toBeNull()
})

test('auth provider initializes from existing tokens', () => {
  tokenStore.set({ accessToken: 'access', refreshToken: 'refresh' })
  const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider })
  expect(result.current.isAuthenticated).toBe(true)
})

test('auth hook requires a provider', () => {
  expect(() => renderHook(() => useAuth())).toThrow('useAuth must be used within AuthProvider')
})
