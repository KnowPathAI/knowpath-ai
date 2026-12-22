import { useState, type ReactNode } from 'react'
import { tokenStore } from '@/lib/http/token-store'
import { AuthContext, type AuthState } from './use-auth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setAuthenticated] = useState(() => tokenStore.accessToken !== null)

  const login: AuthState['login'] = (tokens) => {
    tokenStore.set(tokens)
    setAuthenticated(true)
  }

  const logout = () => {
    tokenStore.clear()
    setAuthenticated(false)
  }

  return <AuthContext.Provider value={{ isAuthenticated, login, logout }}>{children}</AuthContext.Provider>
}
