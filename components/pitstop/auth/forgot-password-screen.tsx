'use client'

import { useState, type FormEvent } from 'react'
import { MailCheck, Mail } from 'lucide-react'
import { AuthHeader } from './auth-layout'
import { AuthField, AuthSubmit } from './auth-fields'
import { PillButton } from '../primitives'
import { isEmail, useAuth } from './auth-store'

export function ForgotPasswordScreen() {
  const { requestPasswordReset, goTo } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!isEmail(email)) {
      setError('Ingresá un email válido')
      return
    }
    setError(undefined)
    setPending(true)
    await requestPasswordReset(email)
    setPending(false)
    setSent(true)
  }

  if (sent) {
    return (
      <div className="text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-red-50">
          <MailCheck className="size-7 text-red-600" strokeWidth={1.75} />
        </div>
        <h1 className="mt-6 font-display text-[28px] font-bold leading-tight tracking-[-0.03em] text-foreground text-balance">
          Revisá tu correo
        </h1>
        <p className="mx-auto mt-2 max-w-[19rem] text-[15px] leading-relaxed text-neutral-500 text-pretty">
          Si <span className="font-medium text-foreground">{email}</span> tiene una
          cuenta en PitStop, te enviamos un enlace para restablecer tu contraseña.
        </p>

        <PillButton
          className="mt-8 h-[52px] w-full"
          onClick={() => goTo('login')}
        >
          Volver a iniciar sesión
        </PillButton>

        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-4 rounded-sm text-sm font-semibold text-neutral-500 underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
        >
          Usar otro email
        </button>
      </div>
    )
  }

  return (
    <>
      <AuthHeader
        title="¿Olvidaste tu contraseña?"
        subtitle="Ingresá tu email y te mandamos un enlace para crear una nueva"
        onBack={() => goTo('login')}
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
          error={error}
        />

        <div className="pt-3">
          <AuthSubmit pending={pending} pendingLabel="Enviando…">
            Enviar enlace
          </AuthSubmit>
        </div>
      </form>
    </>
  )
}
