'use client'

import type { ReactNode } from 'react'
import { AuthLayout } from './auth-layout'
import { LoginScreen } from './login-screen'
import { RegisterScreen } from './register-screen'
import { ForgotPasswordScreen } from './forgot-password-screen'
import { useAuth } from './auth-store'

function CurrentAuthScreen() {
  const { screen } = useAuth()
  switch (screen) {
    case 'register':
      return <RegisterScreen />
    case 'forgot':
      return <ForgotPasswordScreen />
    default:
      return <LoginScreen />
  }
}

/** Muestra la app sólo con sesión iniciada; si no, el flujo de autenticación. */
export function AuthGate({ children }: { children: ReactNode }) {
  const { user, screen } = useAuth()

  if (user) return <>{children}</>

  return (
    <AuthLayout>
      {/* La key remonta la pantalla: reinicia el formulario y anima la transición. */}
      <div key={screen} className="animate-fade-in">
        <CurrentAuthScreen />
      </div>
    </AuthLayout>
  )
}
