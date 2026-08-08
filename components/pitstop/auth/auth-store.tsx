'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type AuthUser = {
  name: string
  email: string
  initials: string
}

export type AuthScreen = 'login' | 'register' | 'forgot'

type Auth = {
  user: AuthUser | null
  screen: AuthScreen
  goTo: (screen: AuthScreen) => void
  signIn: (email: string, password: string) => Promise<void>
  signUp: (name: string, email: string, password: string) => Promise<void>
  requestPasswordReset: (email: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<Auth | null>(null)

/** El prototipo no tiene backend: simulamos la latencia de la red. */
const NETWORK_DELAY = 650
const wait = (ms = NETWORK_DELAY) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

function capitalize(value: string): string {
  return value.charAt(0).toLocaleUpperCase('es-AR') + value.slice(1)
}

/** "tomi.serra@gmail.com" -> "Tomi Serra" */
export function nameFromEmail(email: string): string {
  const local = email.trim().split('@')[0] ?? ''
  const parts = local.split(/[._\-+]+/).filter(Boolean)
  if (parts.length === 0) return 'Usuario PitStop'
  return parts.slice(0, 2).map(capitalize).join(' ')
}

export function initialsFrom(name: string): string {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
  return (letters || 'PS').toLocaleUpperCase('es-AR')
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [screen, setScreen] = useState<AuthScreen>('login')

  const goTo = useCallback((next: AuthScreen) => setScreen(next), [])

  // Mock: cualquier email y contraseña son válidos.
  const signIn = useCallback(async (email: string) => {
    await wait()
    const name = nameFromEmail(email)
    setUser({ name, email: email.trim(), initials: initialsFrom(name) })
  }, [])

  const signUp = useCallback(async (name: string, email: string) => {
    await wait()
    const clean = name.trim()
    setUser({ name: clean, email: email.trim(), initials: initialsFrom(clean) })
  }, [])

  const requestPasswordReset = useCallback(async () => {
    await wait()
  }, [])

  const signOut = useCallback(() => {
    setUser(null)
    setScreen('login')
  }, [])

  const value = useMemo<Auth>(
    () => ({
      user,
      screen,
      goTo,
      signIn,
      signUp,
      requestPasswordReset,
      signOut,
    }),
    [user, screen, goTo, signIn, signUp, requestPasswordReset, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): Auth {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
