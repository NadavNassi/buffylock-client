import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { auth as authApi, type User } from '../api/client'

type AuthState = {
  user: User | null
  hasPIN: boolean
  isUnlocked: boolean
}

type AuthContextType = AuthState & {
  login: (email: string, password: string) => Promise<void>
  register: (data: { invite_code: string; email: string; password: string; name: string; pin: string }) => Promise<void>
  logout: () => Promise<void>
  unlock: (pin: string) => Promise<void>
  lock: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    hasPIN: false,
    isUnlocked: false,
  })

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email, password)
    setState({ user: res.user, hasPIN: res.has_pin, isUnlocked: false })
  }, [])

  const register = useCallback(async (data: { invite_code: string; email: string; password: string; name: string; pin: string }) => {
    await authApi.register(data)
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    setState({ user: null, hasPIN: false, isUnlocked: false })
  }, [])

  const unlock = useCallback(async (pin: string) => {
    await authApi.unlock(pin)
    setState(prev => ({ ...prev, isUnlocked: true }))
  }, [])

  const lock = useCallback(() => {
    setState(prev => ({ ...prev, isUnlocked: false }))
  }, [])

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, unlock, lock }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
