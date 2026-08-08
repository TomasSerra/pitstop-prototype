'use client'

import { useState, type FormEvent } from 'react'
import { Mail } from 'lucide-react'
import { AuthHeader, AuthFooterLink } from './auth-layout'
import { AuthField, AuthSubmit, Checkbox, PasswordField } from './auth-fields'
import { isEmail, useAuth } from './auth-store'

export function LoginScreen() {
  const { signIn, goTo } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: typeof errors = {}
    if (!isEmail(email)) nextErrors.email = 'Ingresá un email válido'
    if (password.length < 1) nextErrors.password = 'Ingresá tu contraseña'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setPending(true)
    await signIn(email, password)
  }

  return (
    <>
      <AuthHeader
        title="Bienvenido de nuevo"
        subtitle="Ingresá tus datos para volver a tu garage"
      />

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-3.5">
        <AuthField
          label="Email"
          icon={Mail}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Correo electrónico"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />

        <PasswordField
          autoComplete="current-password"
          placeholder="Contraseña"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />

        <div className="flex items-center justify-between gap-3 pt-1">
          <Checkbox
            checked={remember}
            onChange={() => setRemember((current) => !current)}
            label="Recordarme"
          />
          <button
            type="button"
            onClick={() => goTo('forgot')}
            className="rounded-sm text-sm font-semibold text-red-600 underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
          >
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        <div className="pt-3">
          <AuthSubmit pending={pending} pendingLabel="Ingresando…">
            Ingresar
          </AuthSubmit>
        </div>
      </form>

      <AuthFooterLink
        question="¿No tenés cuenta?"
        action="Registrate"
        onClick={() => goTo('register')}
      />
    </>
  )
}
