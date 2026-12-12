import { createContext, useContext, useState, type ReactNode } from 'react'
import { tokenStore } from '@/lib/http/token-store'

interface AuthState {
  isAuthenticated: boolean
  login: (tokens: { accessToken: string; refreshToken: string }) => void
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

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

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
