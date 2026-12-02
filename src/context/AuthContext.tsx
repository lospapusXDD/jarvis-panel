import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { loadSession, login as loginRequest, loginAs as loginAsRequest, logout as logoutRequest } from '../services/auth'
import type { Role, User } from '../types'

type AuthContextValue = {
  user: User | null
  login: (email: string, password: string) => Promise<User>
  loginAs: (role: Role) => Promise<User>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => loadSession())

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      async login(email, password) {
        const next = await loginRequest(email, password)
        setUser(next)
        return next
      },
      async loginAs(role) {
        const next = await loginAsRequest(role)
        setUser(next)
        return next
      },
      logout() {
        logoutRequest()
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
